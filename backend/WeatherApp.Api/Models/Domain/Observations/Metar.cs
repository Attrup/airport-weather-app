using WeatherApp.Api.Models.Domain.Conditions;

namespace WeatherApp.Api.Models.Domain.Observations;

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
    double? WindGustKnots,
    IReadOnlyList<CloudLayer>? CloudLayers)
{
    /// <summary>
    /// The wind component along a runway, in knots. Positive is a headwind and negative a tailwind.
    /// Null when the wind speed or direction is missing, for example for a variable wind.
    /// </summary>
    /// <param name="runwayHeadingDegrees">The runway heading, in the same reference as the wind direction.</param>
    public double? HeadwindKnots(double runwayHeadingDegrees) =>
        WindComponent(runwayHeadingDegrees, Math.Cos);

    /// <summary>
    /// The wind component across a runway, in knots. Positive is from the right of the runway
    /// heading and negative from the left. Null when the wind speed or direction is missing.
    /// </summary>
    /// <param name="runwayHeadingDegrees">The runway heading, in the same reference as the wind direction.</param>
    public double? CrosswindKnots(double runwayHeadingDegrees) =>
        WindComponent(runwayHeadingDegrees, Math.Sin);

    // The wind direction is where the wind comes from, so a wind from the runway heading is a headwind.
    private double? WindComponent(double runwayHeadingDegrees, Func<double, double> trigonometricFunction)
    {
        if (WindSpeedKnots is not { } speed || WindDirectionDegrees is not { } direction)
        {
            return null;
        }

        var delta = double.DegreesToRadians(direction - runwayHeadingDegrees);
        return speed * trigonometricFunction(delta);
    }
}
