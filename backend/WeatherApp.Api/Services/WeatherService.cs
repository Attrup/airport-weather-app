using WeatherApp.Api.Clients;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Responses;

namespace WeatherApp.Api.Services;

public class WeatherService(IWeatherApiClient weatherApiClient) : IWeatherService
{
    public async Task<AirportWeatherResponse> GetAirportWeatherAsync(Icao icao, CancellationToken cancellationToken)
    {
        var metar = await weatherApiClient.FetchAirportWeatherAsync(icao, cancellationToken);

        return new AirportWeatherResponse(
            icao.Value,
            metar.ObservedAt,
            metar.RawText,
            MapTemperature(metar),
            MapPressure(metar),
            MapVisibility(metar),
            MapWind(metar),
            metar.CloudLayers);
    }

    private static Temperature? MapTemperature(Metar metar) =>
        metar.TemperatureCelsius is null ? null : new Temperature(metar.TemperatureCelsius);

    private static Pressure? MapPressure(Metar metar) =>
        metar is { PressureHectopascals: null, PressureInchesOfMercury: null, PressureReportedInHectopascals: null }
            ? null
            : new Pressure(
                metar.PressureHectopascals, metar.PressureInchesOfMercury, metar.PressureReportedInHectopascals);

    private static Visibility? MapVisibility(Metar metar) =>
        metar is { VisibilityMeters: null, VisibilityStatuteMiles: null }
            ? null
            : new Visibility(metar.VisibilityMeters, metar.VisibilityStatuteMiles);

    private static Wind? MapWind(Metar metar) =>
        metar is { WindSpeedKnots: null, WindDirectionDegrees: null }
            ? null
            : new Wind(metar.WindSpeedKnots, metar.WindDirectionDegrees);
}
