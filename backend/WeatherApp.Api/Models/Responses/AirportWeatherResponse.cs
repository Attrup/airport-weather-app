namespace WeatherApp.Api.Models.Responses;

public sealed record AirportWeatherResponse(
    string Icao,
    Temperature? Temperature,
    Pressure? Pressure,
    Visibility? Visibility,
    Wind? Wind,
    IReadOnlyList<CloudLayer>? CloudLayers);
