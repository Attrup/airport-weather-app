using WeatherApp.Api.Models.Domain.Conditions;
using WeatherApp.Api.Models.Domain.Forecasts;
using WeatherApp.Api.Models.Responses.Conditions;

namespace WeatherApp.Api.Models.Responses.Forecasts;

/// <summary>
/// One group of a forecast. A value is null when the group does not state it, which usually
/// means that it is unchanged from the conditions before the group.
/// </summary>
public sealed record TafGroupResponse(
    TafGroupKind Kind,
    int? ProbabilityPercent,
    DateTimeOffset? ValidFrom,
    DateTimeOffset? ValidTo,
    FlightRules? FlightRules,
    FlightCategory? FlightCategory,
    Wind? Wind,
    Visibility? Visibility,
    IReadOnlyList<CloudLayer>? CloudLayers,
    IReadOnlyList<string>? Weather,
    string? RawText);
