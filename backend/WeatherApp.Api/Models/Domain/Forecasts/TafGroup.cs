using WeatherApp.Api.Models.Domain.Conditions;

namespace WeatherApp.Api.Models.Domain.Forecasts;

/// <summary>
/// One group of a forecast. A value is null when the group does not state it, which usually
/// means that it is unchanged from the conditions before the group.
/// </summary>
public sealed record TafGroup(
    TafGroupKind Kind,
    int? ProbabilityPercent,
    DateTimeOffset? ValidFrom,
    DateTimeOffset? ValidTo,
    FlightRules? FlightRules,
    double? WindSpeedKnots,
    int? WindDirectionDegrees,
    double? WindGustKnots,
    double? VisibilityMeters,
    double? VisibilityStatuteMiles,
    IReadOnlyList<CloudLayer>? CloudLayers,
    IReadOnlyList<string>? Weather,
    string? RawText);
