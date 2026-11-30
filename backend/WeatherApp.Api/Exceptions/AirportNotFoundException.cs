using WeatherApp.Api.Models.Domain;

namespace WeatherApp.Api.Exceptions;

public class AirportNotFoundException(Icao icao)
    : Exception($"Airport '{icao}' was not found.");
