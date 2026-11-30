using WeatherApp.Api.Models.Domain;

namespace WeatherApp.Api.Exceptions;

public class WeatherNotAvailableException(Icao icao)
    : WeatherAppException($"No weather conditions are available for '{icao}'.");
