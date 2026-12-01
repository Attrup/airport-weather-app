namespace WeatherApp.Api.Models.Responses.Forecasts;

/// <summary>
/// A forecast. The periods are the timeline of prevailing conditions, and the variations are
/// temporary or probable deviations from them. Both are ordered by start time.
/// </summary>
public sealed record TafResponse(
    string? Station,
    DateTimeOffset? IssuedAt,
    DateTimeOffset? ValidFrom,
    DateTimeOffset? ValidTo,
    string? RawTaf,
    IReadOnlyList<TafGroupResponse> Periods,
    IReadOnlyList<TafGroupResponse> Variations);
