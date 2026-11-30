using WeatherApp.Api.Models;

namespace WeatherApp.Api.Services;

public interface IWeatherService
{
    Task<AirportWeatherResponse> GetAirportWeatherAsync(string icao, CancellationToken cancellationToken);
}
