using WeatherApp.Api.Clients;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Responses;

namespace WeatherApp.Api.Services;

public class WeatherService(IWeatherApiClient weatherApiClient) : IWeatherService
{
    public Task<AirportWeatherResponse> GetAirportWeatherAsync(Icao icao, CancellationToken cancellationToken)
    {
        return weatherApiClient.FetchAirportWeatherAsync(icao, cancellationToken);
    }
}
