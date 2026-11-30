using WeatherApp.Api.Models;

namespace WeatherApp.Api.Clients;

public interface IWeatherApiClient
{
    Task<AirportWeatherResponse> FetchAirportWeatherAsync(Icao icao, CancellationToken cancellationToken);
}
