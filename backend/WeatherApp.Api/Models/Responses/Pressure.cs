namespace WeatherApp.Api.Models.Responses;

public sealed record Pressure(
    double? Hectopascals,
    double? InchesOfMercury,
    bool? ReportedInHectopascals);
