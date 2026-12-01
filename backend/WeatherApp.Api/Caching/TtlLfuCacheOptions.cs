namespace WeatherApp.Api.Caching;

/// <param name="Ttl">How long a value stays in the cache after it has been loaded.</param>
/// <param name="MaxEntries">
/// How many values the cache holds before it starts evicting the least frequently used ones. Size it from
/// the load characteristics: how many distinct keys are requested, how much memory a value takes and the
/// hit rate that is wanted.
/// </param>
public sealed record TtlLfuCacheOptions(TimeSpan Ttl, int MaxEntries);
