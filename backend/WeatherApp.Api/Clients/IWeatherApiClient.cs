using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Responses;

namespace WeatherApp.Api.Clients;

public interface IWeatherApiClient
{
    Task<AirportWeatherResponse> FetchAirportWeatherAsync(Icao icao, CancellationToken cancellationToken);
}
