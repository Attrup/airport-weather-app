namespace WeatherApp.Api.Models.Responses.Conditions;

public sealed record Pressure(
    double? Hectopascals,
    double? InchesOfMercury,
    bool? ReportedInHectopascals);
