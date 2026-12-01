using System.Net;
using System.Text.Json;
using WeatherApp.Api.Clients.Dtos;
using WeatherApp.Api.Clients.Mapping;
using WeatherApp.Api.Exceptions;
using WeatherApp.Api.Models.Domain;

namespace WeatherApp.Api.Clients;

public class WeatherApiClient(HttpClient httpClient) : IWeatherApiClient
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public async Task<AirportReport> FetchAirportReportAsync(Icao icao, CancellationToken cancellationToken)
    {
        WeatherReportDto? report;
        try
        {
            using var response = await httpClient.GetAsync($"weather/report/{icao.Value}", cancellationToken);

            if (response.StatusCode == HttpStatusCode.NotFound)
            {
                throw new AirportNotFoundException(icao);
            }

            if (!response.IsSuccessStatusCode)
            {
                throw new WeatherServiceUnavailableException(
                    $"Weather API returned status {(int)response.StatusCode}.");
            }

            report = await response.Content.ReadFromJsonAsync<WeatherReportDto>(JsonOptions, cancellationToken);
        }
        catch (HttpRequestException ex)
        {
            throw new WeatherServiceUnavailableException("Weather API could not be reached.", ex);
        }
        catch (JsonException ex)
        {
            throw new WeatherServiceUnavailableException("Weather API returned an unreadable response.", ex);
        }
        catch (OperationCanceledException ex) when (!cancellationToken.IsCancellationRequested)
        {
            throw new WeatherServiceUnavailableException("Weather API request timed out.", ex);
        }

        var conditions = report?.Report?.Conditions;
        var forecast = report?.Report?.Forecast;

        return new AirportReport(
            conditions is null ? null : MetarMapper.ToMetar(conditions),
            forecast is null ? null : TafMapper.ToTaf(forecast));
    }
}
