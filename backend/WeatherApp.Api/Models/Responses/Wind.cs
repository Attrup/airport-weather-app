namespace WeatherApp.Api.Models.Responses;

public sealed record Wind(double? SpeedKnots, int? DirectionDegrees, double? GustKnots);
