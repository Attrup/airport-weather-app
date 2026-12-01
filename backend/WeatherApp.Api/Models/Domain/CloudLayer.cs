namespace WeatherApp.Api.Models.Domain;

public sealed record CloudLayer(
    CloudCoverage? Coverage,
    double? AltitudeFeet,
    bool? IsCeiling);
