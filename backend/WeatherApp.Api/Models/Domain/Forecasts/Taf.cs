namespace WeatherApp.Api.Models.Domain.Forecasts;

/// <summary>
/// A terminal aerodrome forecast. The groups are split in two lists, both ordered by start time:
/// the periods form the timeline of prevailing conditions, and the variations are temporary or
/// probable deviations from them.
/// </summary>
public sealed record Taf(
    string? Station,
    DateTimeOffset? IssuedAt,
    DateTimeOffset? ValidFrom,
    DateTimeOffset? ValidTo,
    string? RawText,
    IReadOnlyList<TafGroup> Periods,
    IReadOnlyList<TafGroup> Variations);
