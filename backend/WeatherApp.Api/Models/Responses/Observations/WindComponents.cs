namespace WeatherApp.Api.Models.Responses.Observations;

/// <summary>
/// The wind relative to a runway. A negative headwind is a tailwind, and a negative crosswind
/// is a wind from the left of the runway heading.
/// </summary>
public sealed record WindComponents(
    int RunwayHeadingDegrees,
    double? HeadwindKnots,
    double? CrosswindKnots);
