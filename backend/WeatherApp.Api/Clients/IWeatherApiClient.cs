using WeatherApp.Api.Clients.Dtos;
using WeatherApp.Api.Models.Domain;

namespace WeatherApp.Api.Clients;

public interface IWeatherApiClient
{
    Task<ConditionsDto> FetchAirportWeatherAsync(Icao icao, CancellationToken cancellationToken);
}
