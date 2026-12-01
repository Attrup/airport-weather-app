using WeatherApp.Api.Models.Domain;

namespace WeatherApp.Api.Clients;

public interface IWeatherApiClient
{
    Task<Metar> FetchAirportWeatherAsync(Icao icao, CancellationToken cancellationToken);
}
