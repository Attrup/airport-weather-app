using WeatherApp.Api.Clients;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Domain.Forecasts;
using WeatherApp.Api.Models.Domain.Observations;
using WeatherApp.Api.Models.Responses;
using WeatherApp.Api.Models.Responses.Conditions;
using WeatherApp.Api.Models.Responses.Forecasts;
using WeatherApp.Api.Models.Responses.Observations;

namespace WeatherApp.Api.Services;

public class WeatherService(IWeatherApiClient weatherApiClient) : IWeatherService
{
    // The weather API has no runway data, so every query uses this fixed runway heading until
    // real runway data is available. Like the METAR wind direction, it is treated as degrees true.
    private const int RunwayHeadingDegrees = 220;

    public async Task<AirportWeatherResponse> GetAirportWeatherAsync(Icao icao, CancellationToken cancellationToken)
    {
        var report = await weatherApiClient.FetchAirportReportAsync(icao, cancellationToken);

        return new AirportWeatherResponse(
            icao.Value,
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
        metar.CloudLayers);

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
            : new WindComponents(RunwayHeadingDegrees, headwind, crosswind);
    }

    private static TafResponse MapTaf(Taf taf) => new(
        taf.Station,
        taf.IssuedAt,
        taf.ValidFrom,
        taf.ValidTo,
        taf.RawText,
        taf.Periods.Select(MapTafGroup).ToList(),
        taf.Variations.Select(MapTafGroup).ToList());

    private static TafGroupResponse MapTafGroup(TafGroup group) => new(
        group.Kind,
        group.ProbabilityPercent,
        group.ValidFrom,
        group.ValidTo,
        group.FlightRules,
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
