namespace WeatherApp.Api.Models.Domain;

/// <summary>
/// The parts of a METAR report that the application uses. A value is null when the
/// report does not contain it.
/// </summary>
public sealed record Metar(
    DateTimeOffset? ObservedAt,
    string? RawText,
    double? TemperatureCelsius,
    double? PressureHectopascals,
    double? PressureInchesOfMercury,
    bool? PressureReportedInHectopascals,
    double? VisibilityMeters,
    double? VisibilityStatuteMiles,
    double? WindSpeedKnots,
    int? WindDirectionDegrees,
    IReadOnlyList<CloudLayer>? CloudLayers);
