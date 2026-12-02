namespace WeatherApp.Api.Models.Domain.Conditions;

/// <summary>
/// Categorises the weather from the cloud layers and the visibility. It is shared by everything that
/// carries them, such as a METAR and a forecast group.
/// </summary>
public static class FlightCategoryRules
{
    private const double NoGoCloudBaseFeet = 1000;
    private const double MaybeCloudBaseFeet = 3000;
    private const double NoGoVisibilityMeters = 1500;
    private const double MaybeVisibilityMeters = 5000;

    /// <summary>
    /// The worse of the category of the clouds and the category of the visibility. A part that cannot be
    /// judged because its data is missing counts neither for nor against, so the result is null only when
    /// neither part can be judged.
    /// </summary>
    public static FlightCategory? Categorise(double? visibilityMeters, IReadOnlyList<CloudLayer>? cloudLayers)
    {
        var fromClouds = CategoriseClouds(cloudLayers);
        var fromVisibility = visibilityMeters is { } meters
            ? CategoriseBelow(meters, NoGoVisibilityMeters, MaybeVisibilityMeters)
            : (FlightCategory?)null;

        return (fromClouds, fromVisibility) switch
        {
            ({ } clouds, { } visibility) => (FlightCategory)Math.Max((int)clouds, (int)visibility),
            ({ } clouds, null) => clouds,
            (null, { } visibility) => visibility,
            _ => null
        };
    }

    // Only broken and overcast layers count, as few and scattered clouds are fine. The lowest of them decides.
    // Null when the layers are not reported, or when the only layers that could count have no altitude.
    private static FlightCategory? CategoriseClouds(IReadOnlyList<CloudLayer>? cloudLayers)
    {
        if (cloudLayers is null)
        {
            return null;
        }

        var counting = cloudLayers
            .Where(layer => layer.Coverage is CloudCoverage.Broken or CloudCoverage.Overcast)
            .ToList();

        if (counting.Any(layer => layer.AltitudeFeet is not null))
        {
            return CategoriseBelow(
                counting.Min(layer => layer.AltitudeFeet) ?? 0, NoGoCloudBaseFeet, MaybeCloudBaseFeet);
        }

        return counting.Count == 0 ? FlightCategory.Go : null;
    }

    private static FlightCategory CategoriseBelow(double value, double noGoLimit, double maybeLimit) =>
        value < noGoLimit ? FlightCategory.NoGo
        : value < maybeLimit ? FlightCategory.Maybe
        : FlightCategory.Go;
}
