namespace WeatherApp.Api.Models.Responses;

public sealed record AirportWeatherResponse(string Icao, MetarResponse? Metar);
