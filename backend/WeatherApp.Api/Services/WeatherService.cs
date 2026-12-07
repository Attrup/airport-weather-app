using WeatherApp.Api.Caching;
using WeatherApp.Api.Clients;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Domain.Conditions;
using WeatherApp.Api.Models.Domain.Forecasts;
using WeatherApp.Api.Models.Domain.Observations;
using WeatherApp.Api.Models.Responses;
using WeatherApp.Api.Models.Responses.Conditions;
using WeatherApp.Api.Models.Responses.Forecasts;
using WeatherApp.Api.Models.Responses.Observations;

namespace WeatherApp.Api.Services;

public class WeatherService(
    IWeatherApiClient weatherApiClient,
    TtlLfuCache<Icao, AirportWeatherResponse> cache) : IWeatherService
{
    // The weather API has no runway data, so every query uses this fixed runway heading until
    // real runway data is available. Like the METAR wind direction, it is treated as degrees true.
    private const int RunwayHeadingDegrees = 220;

    public Task<AirportWeatherResponse> GetAirportWeatherAsync(Icao icao, CancellationToken cancellationToken) =>
        cache.GetOrAddAsync(icao, () => FetchAirportWeatherAsync(icao), cancellationToken);

    // The cache shares a single fetch between the requests that are waiting for the same airport, so it
    // must not depend on the cancellation of any one of them. The client's timeout bounds the fetch.
    private async Task<AirportWeatherResponse> FetchAirportWeatherAsync(Icao icao)
    {
        var report = await weatherApiClient.FetchAirportReportAsync(icao, CancellationToken.None);

        return new AirportWeatherResponse(
            icao.Value,
            RunwayHeadingDegrees,
            report.Metar is null ? null : MapMetar(report.Metar),
            report.Taf is null ? null : MapTaf(report.Taf));
    }

    private static MetarResponse MapMetar(Metar metar) => new(
        metar.ObservedAt,
        metar.RawText,
        MapTemperature(metar),
        MapPressure(metar),
        MapVisibility(metar),
        MapWind(metar),
        MapWindComponents(metar),
        metar.CloudLayers,
        FlightCategoryRules.Categorise(metar.VisibilityMeters, metar.CloudLayers));

    private static Temperature? MapTemperature(Metar metar) =>
        metar.TemperatureCelsius is null ? null : new Temperature(metar.TemperatureCelsius);

    private static Pressure? MapPressure(Metar metar) =>
        metar is { PressureHectopascals: null, PressureInchesOfMercury: null, PressureReportedInHectopascals: null }
            ? null
            : new Pressure(
                metar.PressureHectopascals, metar.PressureInchesOfMercury, metar.PressureReportedInHectopascals);

    private static Visibility? MapVisibility(Metar metar) =>
        MapVisibility(metar.VisibilityMeters, metar.VisibilityStatuteMiles);

    private static Wind? MapWind(Metar metar) =>
        MapWind(metar.WindSpeedKnots, metar.WindDirectionDegrees, metar.WindGustKnots);

    private static WindComponents? MapWindComponents(Metar metar)
    {
        var headwind = metar.HeadwindKnots(RunwayHeadingDegrees);
        var crosswind = metar.CrosswindKnots(RunwayHeadingDegrees);

        return headwind is null && crosswind is null
            ? null
            : new WindComponents(headwind, crosswind);
    }

    private static TafResponse MapTaf(Taf taf) => new(
        taf.Station,
        taf.IssuedAt,
        taf.ValidFrom,
        taf.ValidTo,
        taf.RawText,
        taf.Periods.Select(group => MapTafGroup(taf, group)).ToList(),
        taf.Variations.Select(group => MapTafGroup(taf, group)).ToList());

    private static TafGroupResponse MapTafGroup(Taf taf, TafGroup group) => new(
        group.Kind,
        group.ProbabilityPercent,
        group.ValidFrom,
        group.ValidTo,
        group.FlightRules,
        taf.FlightCategoryOf(group),
        MapWind(group.WindSpeedKnots, group.WindDirectionDegrees, group.WindGustKnots),
        MapVisibility(group.VisibilityMeters, group.VisibilityStatuteMiles),
        group.CloudLayers,
        group.Weather,
        group.RawText);

    private static Visibility? MapVisibility(double? meters, double? statuteMiles) =>
        meters is null && statuteMiles is null ? null : new Visibility(meters, statuteMiles);

    private static Wind? MapWind(double? speedKnots, int? directionDegrees, double? gustKnots) =>
        speedKnots is null && directionDegrees is null && gustKnots is null
            ? null
            : new Wind(speedKnots, directionDegrees, gustKnots);
}
