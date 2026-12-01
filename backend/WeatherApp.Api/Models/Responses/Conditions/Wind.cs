namespace WeatherApp.Api.Models.Responses.Conditions;

public sealed record Wind(double? SpeedKnots, int? DirectionDegrees, double? GustKnots);
