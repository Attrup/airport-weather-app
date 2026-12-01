using Microsoft.Extensions.Time.Testing;
using WeatherApp.Api.Caching;

namespace WeatherApp.Tests.Caching;

public class TtlLfuCacheTests
{
    private static readonly TimeSpan Ttl = TimeSpan.FromMinutes(30);

    private readonly FakeTimeProvider _time = new();
    private int _loads;

    private TtlLfuCache<string, string> CreateCache(int maxEntries = 5) =>
        new(new TtlLfuCacheOptions(Ttl, maxEntries), _time);

    // Loads a value derived from the key and counts how often a load happens.
    private Func<Task<string>> Load(string key) => () =>
    {
        Interlocked.Increment(ref _loads);
        return Task.FromResult($"weather for {key}");
    };

    [Fact]
    public async Task GetOrAddAsync_WithinTheTtl_ReturnsTheCachedValueWithoutLoadingAgain()
    {
        var cache = CreateCache();

        await cache.GetOrAddAsync("EKCH", Load("EKCH"));
        _time.Advance(Ttl - TimeSpan.FromSeconds(1));
        var value = await cache.GetOrAddAsync("EKCH", Load("EKCH"));

        Assert.Equal("weather for EKCH", value);
        Assert.Equal(1, _loads);
    }

    [Fact]
    public async Task GetOrAddAsync_AfterTheTtl_LoadsTheValueAgain()
    {
        var cache = CreateCache();

        await cache.GetOrAddAsync("EKCH", Load("EKCH"));
        _time.Advance(Ttl);
        await cache.GetOrAddAsync("EKCH", Load("EKCH"));

        Assert.Equal(2, _loads);
    }

    [Fact]
    public async Task GetOrAddAsync_DifferentKeys_AreCachedSeparately()
    {
        var cache = CreateCache();

        var first = await cache.GetOrAddAsync("EKCH", Load("EKCH"));
        var second = await cache.GetOrAddAsync("EGLL", Load("EGLL"));

        Assert.Equal("weather for EKCH", first);
        Assert.Equal("weather for EGLL", second);
        Assert.Equal(2, _loads);
    }

    [Fact]
    public async Task GetOrAddAsync_WhenFull_EvictsTheLeastFrequentlyUsedEntry()
    {
        var cache = CreateCache(maxEntries: 2);
        await cache.GetOrAddAsync("EKCH", Load("EKCH"));
        await cache.GetOrAddAsync("EKCH", Load("EKCH"));
        await cache.GetOrAddAsync("EKCH", Load("EKCH"));
        await cache.GetOrAddAsync("EGLL", Load("EGLL"));

        await cache.GetOrAddAsync("KJFK", Load("KJFK")); // over the size: the least used one, EGLL, goes

        var loadsBefore = _loads;
        await cache.GetOrAddAsync("EKCH", Load("EKCH"));
        Assert.Equal(loadsBefore, _loads); // the frequently used one is still cached
        await cache.GetOrAddAsync("EGLL", Load("EGLL"));
        Assert.Equal(loadsBefore + 1, _loads); // the evicted one has to be loaded again
    }

    [Fact]
    public async Task GetOrAddAsync_WhenFull_EvictsExpiredEntriesBeforeLiveOnes()
    {
        var cache = CreateCache(maxEntries: 2);
        await cache.GetOrAddAsync("EKCH", Load("EKCH"));
        for (var i = 0; i < 5; i++)
        {
            await cache.GetOrAddAsync("EKCH", Load("EKCH")); // well used, but it will expire first
        }
        _time.Advance(TimeSpan.FromMinutes(20));
        await cache.GetOrAddAsync("EGLL", Load("EGLL"));
        _time.Advance(TimeSpan.FromMinutes(15)); // EKCH has expired, EGLL has not

        await cache.GetOrAddAsync("KJFK", Load("KJFK"));

        var loadsBefore = _loads;
        await cache.GetOrAddAsync("EGLL", Load("EGLL"));
        Assert.Equal(loadsBefore, _loads); // the live entry was kept, though it was used less
    }

    [Fact]
    public async Task GetOrAddAsync_ConcurrentCallsForTheSameKey_ShareOneLoad()
    {
        var cache = CreateCache();
        var loads = 0;
        var gate = new TaskCompletionSource<string>(TaskCreationOptions.RunContinuationsAsynchronously);
        Task<string> SlowLoad()
        {
            Interlocked.Increment(ref loads);
            return gate.Task;
        }

        var requests = Enumerable.Range(0, 50)
            .Select(_ => Task.Run(() => cache.GetOrAddAsync("EKCH", SlowLoad)))
            .ToArray();
        while (Volatile.Read(ref loads) == 0)
        {
            await Task.Yield();
        }
        gate.SetResult("weather for EKCH");
        var values = await Task.WhenAll(requests);

        Assert.Equal(1, loads);
        Assert.All(values, value => Assert.Equal("weather for EKCH", value));
    }

    [Fact]
    public async Task GetOrAddAsync_WhenTheLoadFails_DoesNotCacheTheFailure()
    {
        var cache = CreateCache();

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => cache.GetOrAddAsync("EKCH", () => Task.FromException<string>(new InvalidOperationException())));
        var value = await cache.GetOrAddAsync("EKCH", Load("EKCH"));

        Assert.Equal("weather for EKCH", value);
        Assert.Equal(1, _loads);
    }

    [Fact]
    public async Task GetOrAddAsync_WhenOneCallerCancels_TheOthersStillGetTheValue()
    {
        var cache = CreateCache();
        var loads = 0;
        var gate = new TaskCompletionSource<string>(TaskCreationOptions.RunContinuationsAsynchronously);
        Task<string> SlowLoad()
        {
            Interlocked.Increment(ref loads);
            return gate.Task;
        }
        using var cancellation = new CancellationTokenSource();

        var cancelled = cache.GetOrAddAsync("EKCH", SlowLoad, cancellation.Token);
        var other = cache.GetOrAddAsync("EKCH", SlowLoad);
        await cancellation.CancelAsync();
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => cancelled);
        gate.SetResult("weather for EKCH");

        Assert.Equal("weather for EKCH", await other);
        Assert.Equal(1, loads);
    }

    [Fact]
    public async Task GetOrAddAsync_UnderParallelLoad_ReturnsTheRightValuesAndStaysWithinTheSize()
    {
        var cache = new TtlLfuCache<int, int>(new TtlLfuCacheOptions(Ttl, MaxEntries: 5), _time);

        await Parallel.ForEachAsync(
            Enumerable.Range(0, 2000),
            new ParallelOptions { MaxDegreeOfParallelism = 16 },
            async (i, _) =>
            {
                var key = i % 50;
                Assert.Equal(key * 2, await cache.GetOrAddAsync(key, () => Task.FromResult(key * 2)));
            });

        Assert.InRange(cache.Count, 1, 5);
    }

    [Theory]
    [InlineData(0, 5)]
    [InlineData(30, 0)]
    public void Constructor_NonPositiveTtlOrSize_Throws(int ttlMinutes, int maxEntries)
    {
        Assert.Throws<ArgumentOutOfRangeException>(
            () => new TtlLfuCache<string, string>(
                new TtlLfuCacheOptions(TimeSpan.FromMinutes(ttlMinutes), maxEntries), _time));
    }
}
