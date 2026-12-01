using WeatherApp.Api.Clients.Dtos;
using WeatherApp.Api.Models.Domain.Conditions;

namespace WeatherApp.Api.Clients.Mapping;

internal static class CloudLayerMapper
{
    public static IReadOnlyList<CloudLayer>? ToCloudLayers(IReadOnlyList<CloudLayerDto>? layers) =>
        layers?.Select(MapCloudLayer).ToList();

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
