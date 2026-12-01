using WeatherApp.Api.Models.Domain;

namespace WeatherApp.Api.Models.Responses;

public sealed record AirportWeatherResponse(
    string Icao,
    DateTimeOffset? ObservedAt,
    string? RawMetar,
    Temperature? Temperature,
    Pressure? Pressure,
    Visibility? Visibility,
    Wind? Wind,
    IReadOnlyList<CloudLayer>? CloudLayers);
