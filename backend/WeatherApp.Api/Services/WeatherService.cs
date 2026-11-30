using WeatherApp.Api.Clients;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Responses;

namespace WeatherApp.Api.Services;

public class WeatherService(IWeatherApiClient weatherApiClient) : IWeatherService
{
    public async Task<AirportWeatherResponse> GetAirportWeatherAsync(Icao icao, CancellationToken cancellationToken)
    {
        await weatherApiClient.FetchAirportWeatherAsync(icao, cancellationToken);
        throw new NotImplementedException();
    }
}
