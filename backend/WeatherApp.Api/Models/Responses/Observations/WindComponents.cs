namespace WeatherApp.Api.Models.Responses.Observations;

/// <summary>
/// The wind relative to the runway heading of the response. A negative headwind is a tailwind,
/// and a negative crosswind is a wind from the left of the runway heading.
/// </summary>
public sealed record WindComponents(double? HeadwindKnots, double? CrosswindKnots);
