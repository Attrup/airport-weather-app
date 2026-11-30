using WeatherApp.Api.Models;

namespace WeatherApp.Api.Services;

public interface IWeatherService
{
    Task<AirportWeatherResponse> GetAirportWeatherAsync(Icao icao, CancellationToken cancellationToken);
}
