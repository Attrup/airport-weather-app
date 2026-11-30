using WeatherApp.Api.Clients;
using WeatherApp.Api.Models;

namespace WeatherApp.Api.Services;

public class WeatherService(IWeatherApiClient weatherApiClient) : IWeatherService
{
    public Task<AirportWeatherResponse> GetAirportWeatherAsync(string icao, CancellationToken cancellationToken)
    {
        return weatherApiClient.FetchAirportWeatherAsync(icao, cancellationToken);
    }
}
