using System.Collections.Concurrent;

namespace WeatherApp.Api.Caching;

/// <summary>
/// A thread-safe cache whose values expire after a time to live (TTL) and which evicts the least
/// frequently used (LFU) value when it is full.
/// </summary>
/// <remarks>
/// <list type="bullet">
/// <item>Hits are lock-free: they only read the entry and bump its counter.</item>
/// <item>
/// Concurrent requests for a key that is not cached share a single load, so a slow source is only
/// asked once. A load that fails is not cached, and the next request tries again.
/// </item>
/// <item>
/// When an insertion takes the cache over its size, expired values are evicted first and then the
/// least frequently used one, the oldest of which goes first. Eviction scans the entries, which is
/// fine for a bounded cache because it only happens on a miss, and a miss is already the slow path.
/// </item>
/// <item>Expired values that are not evicted stay until they are requested again or the cache is full.</item>
/// </list>
/// </remarks>
public sealed class TtlLfuCache<TKey, TValue> where TKey : notnull
{
    private readonly ConcurrentDictionary<TKey, Entry> _entries = new();
    private readonly object _evictionLock = new();
    private readonly TtlLfuCacheOptions _options;
    private readonly TimeProvider _timeProvider;
    private long _sequence;

    public TtlLfuCache(TtlLfuCacheOptions options, TimeProvider timeProvider)
    {
        ArgumentOutOfRangeException.ThrowIfLessThanOrEqual(options.Ttl, TimeSpan.Zero);
        ArgumentOutOfRangeException.ThrowIfLessThan(options.MaxEntries, 1);

        _options = options;
        _timeProvider = timeProvider;
    }

    /// <summary>The number of entries, including expired ones that have not been evicted yet.</summary>
    public int Count => _entries.Count;

    /// <summary>
    /// Returns the cached value for the key, or loads it with the factory. A caller that cancels stops
    /// waiting, but the load carries on for the other callers that share it.
    /// </summary>
    public async Task<TValue> GetOrAddAsync(
        TKey key, Func<Task<TValue>> factory, CancellationToken cancellationToken = default)
    {
        while (true)
        {
            if (_entries.TryGetValue(key, out var existing))
            {
                if (!IsExpired(existing))
                {
                    Interlocked.Increment(ref existing.Hits);
                    return await existing.Completion.Task.WaitAsync(cancellationToken);
                }

                // Only removes this entry, not a newer one that took its place.
                _entries.TryRemove(new KeyValuePair<TKey, Entry>(key, existing));
            }

            var created = new Entry(Interlocked.Increment(ref _sequence));
            if (!_entries.TryAdd(key, created))
            {
                continue; // Another caller got there first, so look again.
            }

            _ = LoadAsync(key, created, factory);
            EvictIfOverCapacity(created);

            return await created.Completion.Task.WaitAsync(cancellationToken);
        }
    }

    private async Task LoadAsync(TKey key, Entry entry, Func<Task<TValue>> factory)
    {
        try
        {
            var value = await factory();

            // The TTL starts when the value is there, not when it was asked for.
            Volatile.Write(ref entry.ExpiresAtTicks, (_timeProvider.GetUtcNow() + _options.Ttl).UtcTicks);
            entry.Completion.SetResult(value);
        }
        catch (Exception exception)
        {
            _entries.TryRemove(new KeyValuePair<TKey, Entry>(key, entry));
            entry.Completion.SetException(exception);

            // Mark the failure as observed, in case every caller stopped waiting.
            _ = entry.Completion.Task.Exception;
        }
    }

    private void EvictIfOverCapacity(Entry justAdded)
    {
        if (_entries.Count <= _options.MaxEntries)
        {
            return;
        }

        lock (_evictionLock)
        {
            var now = _timeProvider.GetUtcNow().UtcTicks;
            foreach (var pair in _entries.Where(pair => IsExpired(pair.Value, now)).ToList())
            {
                _entries.TryRemove(pair);
            }

            while (_entries.Count > _options.MaxEntries)
            {
                // Loads in progress are not evicted: they are the expensive ones to repeat.
                var victim = _entries
                    .Where(pair => pair.Value != justAdded && pair.Value.Completion.Task.IsCompleted)
                    .OrderBy(pair => Volatile.Read(ref pair.Value.Hits))
                    .ThenBy(pair => pair.Value.Sequence)
                    .Select(pair => (KeyValuePair<TKey, Entry>?)pair)
                    .FirstOrDefault();

                if (victim is null)
                {
                    break; // Everything else is loading, so let the cache run over its size for now.
                }

                _entries.TryRemove(victim.Value);
            }
        }
    }

    private bool IsExpired(Entry entry) => IsExpired(entry, _timeProvider.GetUtcNow().UtcTicks);

    private static bool IsExpired(Entry entry, long nowTicks) => nowTicks >= Volatile.Read(ref entry.ExpiresAtTicks);

    private sealed class Entry(long sequence)
    {
        // A load in progress does not expire.
        public long ExpiresAtTicks = long.MaxValue;

        public long Hits;

        public long Sequence { get; } = sequence;

        public TaskCompletionSource<TValue> Completion { get; } =
            new(TaskCreationOptions.RunContinuationsAsynchronously);
    }
}
