using System.Globalization;
using WeatherApp.Api.Clients;
using WeatherApp.Api.Clients.Dtos;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Responses;

namespace WeatherApp.Api.Services;

public class WeatherService(IWeatherApiClient weatherApiClient) : IWeatherService
{
    public async Task<AirportWeatherResponse> GetAirportWeatherAsync(Icao icao, CancellationToken cancellationToken)
    {
        var conditions = await weatherApiClient.FetchAirportWeatherAsync(icao, cancellationToken);

        return new AirportWeatherResponse(
            icao.Value,
            ParseObservedAt(conditions.DateIssued),
            conditions.Text,
            MapTemperature(conditions),
            MapPressure(conditions),
            MapVisibility(conditions.Visibility),
            MapWind(conditions.Wind),
            conditions.CloudLayersV2?.Select(MapCloudLayer).ToList());
    }

    private static DateTimeOffset? ParseObservedAt(string? dateIssued) =>
        DateTimeOffset.TryParse(dateIssued, CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal, out var observedAt)
            ? observedAt
            : null;

    private static Temperature? MapTemperature(ConditionsDto conditions) =>
        conditions.TempC is null ? null : new Temperature(conditions.TempC);

    private static Pressure? MapPressure(ConditionsDto conditions) =>
        conditions is { PressureHpa: null, PressureHg: null, ReportedAsHpa: null }
            ? null
            : new Pressure(conditions.PressureHpa, conditions.PressureHg, conditions.ReportedAsHpa);

    private static Visibility? MapVisibility(VisibilityDto? visibility) =>
        visibility is null ? null : new Visibility(visibility.DistanceMeter, visibility.DistanceSm);

    private static Wind? MapWind(WindDto? wind) =>
        wind is null ? null : new Wind(wind.SpeedKts, wind.Direction);

    private static CloudLayer MapCloudLayer(CloudLayerDto layer)
    {
        var coverage = MapCoverage(layer.Coverage);

        // The API reports an altitude of 0 for coverage that describes the absence of cloud.
        var altitude = HasAltitude(coverage) ? layer.AltitudeFt : null;

        return new CloudLayer(coverage, altitude, layer.Ceiling);
    }

    private static bool HasAltitude(CloudCoverage? coverage) => coverage is not
        (CloudCoverage.SkyClear
        or CloudCoverage.Clear
        or CloudCoverage.NoSignificantClouds
        or CloudCoverage.NoCloudDetected
        or CloudCoverage.Cavok);

    private static CloudCoverage? MapCoverage(string? coverage) => coverage?.ToLowerInvariant() switch
    {
        null => null,
        "skc" => CloudCoverage.SkyClear,
        "clr" => CloudCoverage.Clear,
        "nsc" => CloudCoverage.NoSignificantClouds,
        "ncd" => CloudCoverage.NoCloudDetected,
        "few" => CloudCoverage.Few,
        "sct" => CloudCoverage.Scattered,
        "bkn" => CloudCoverage.Broken,
        "ovc" => CloudCoverage.Overcast,
        "vv" => CloudCoverage.VerticalVisibility,
        "cavok" => CloudCoverage.Cavok,
        _ => CloudCoverage.Unknown
    };
}
