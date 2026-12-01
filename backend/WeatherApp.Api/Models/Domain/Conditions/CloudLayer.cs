namespace WeatherApp.Api.Models.Domain.Conditions;

public sealed record CloudLayer(
    CloudCoverage? Coverage,
    double? AltitudeFeet,
    bool? IsCeiling);
