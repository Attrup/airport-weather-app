namespace WeatherApp.Api.Models.Responses;

public sealed record CloudLayer(
    CloudCoverage? Coverage,
    double? AltitudeFeet,
    bool? IsCeiling);
