using WeatherApp.Api.Models.Domain;

namespace WeatherApp.Api.Clients;

public interface IWeatherApiClient
{
    Task<AirportReport> FetchAirportReportAsync(Icao icao, CancellationToken cancellationToken);
}
