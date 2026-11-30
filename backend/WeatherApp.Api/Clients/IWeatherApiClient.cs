using WeatherApp.Api.Models;

namespace WeatherApp.Api.Clients;

public interface IWeatherApiClient
{
    Task<AirportWeatherResponse> FetchAirportWeatherAsync(string icao, CancellationToken cancellationToken);
}
