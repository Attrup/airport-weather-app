using WeatherApp.Api.Models;

namespace WeatherApp.Api.Clients;

public class WeatherApiClient(HttpClient httpClient) : IWeatherApiClient
{
    private readonly HttpClient _httpClient = httpClient;

    public Task<AirportWeatherResponse> FetchAirportWeatherAsync(string icao, CancellationToken cancellationToken)
    {
        throw new NotImplementedException();
    }
}
