using WeatherApp.Api.Clients;
using WeatherApp.Api.Exceptions;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Responses;

namespace WeatherApp.Api.Services;

public class WeatherService(IWeatherApiClient weatherApiClient) : IWeatherService
{
    // The weather API has no runway data, so every query uses this fixed runway heading until
    // real runway data is available. Like the METAR wind direction, it is treated as degrees true.
    private const int RunwayHeadingDegrees = 220;

    public async Task<AirportWeatherResponse> GetAirportWeatherAsync(Icao icao, CancellationToken cancellationToken)
    {
        var report = await weatherApiClient.FetchAirportReportAsync(icao, cancellationToken);
        var metar = report.Metar ?? throw new WeatherNotAvailableException(icao);

        return new AirportWeatherResponse(icao.Value, MapMetar(metar));
    }

    private static MetarResponse MapMetar(Metar metar) => new(
        metar.ObservedAt,
        metar.RawText,
        MapTemperature(metar),
        MapPressure(metar),
        MapVisibility(metar),
        MapWind(metar),
        MapWindComponents(metar),
        metar.CloudLayers);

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

    private static WindComponents? MapWindComponents(Metar metar)
    {
        var headwind = metar.HeadwindKnots(RunwayHeadingDegrees);
        var crosswind = metar.CrosswindKnots(RunwayHeadingDegrees);

        return headwind is null && crosswind is null
            ? null
            : new WindComponents(RunwayHeadingDegrees, headwind, crosswind);
    }
}
