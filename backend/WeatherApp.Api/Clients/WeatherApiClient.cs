using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Responses;

namespace WeatherApp.Api.Clients;

public class WeatherApiClient(HttpClient httpClient) : IWeatherApiClient
{
    private readonly HttpClient _httpClient = httpClient;

    public Task<AirportWeatherResponse> FetchAirportWeatherAsync(Icao icao, CancellationToken cancellationToken)
    {
        throw new NotImplementedException();
    }
}
