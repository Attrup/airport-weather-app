using WeatherApp.Api.Models.Domain.Conditions;
using WeatherApp.Api.Models.Domain.Forecasts;

namespace WeatherApp.Tests.Models.Domain.Forecasts;

public class TafTests
{
    private static readonly DateTimeOffset Midnight = new(2026, 12, 2, 0, 0, 0, TimeSpan.Zero);

    private static CloudLayer[] Broken(double feet) => [new(CloudCoverage.Broken, feet, null)];

    private static TafGroup Group(
        TafGroupKind kind, int fromHour, double? visibilityMeters = null, CloudLayer[]? clouds = null) =>
        new(kind, null, Midnight.AddHours(fromHour), Midnight.AddHours(fromHour + 6), null,
            null, null, null, visibilityMeters, null, clouds, null, null);

    private static Taf Forecast(TafGroup[] periods, params TafGroup[] variations) =>
        new(null, null, null, null, null, periods, variations);

    [Fact]
    public void FlightCategoryOf_AGroupStatingBoth_UsesItsOwnValues()
    {
        var group = Group(TafGroupKind.From, 6, visibilityMeters: 9000, clouds: Broken(2000));
        var taf = Forecast([Group(TafGroupKind.Base, 0, 800, Broken(500)), group]);

        Assert.Equal(FlightCategory.Maybe, taf.FlightCategoryOf(group));
    }

    [Fact]
    public void FlightCategoryOf_AGroupStatingOnlyClouds_TakesTheVisibilityOfTheEarlierPeriod()
    {
        var group = Group(TafGroupKind.Becoming, 6, clouds: Broken(5000));
        var taf = Forecast([Group(TafGroupKind.Base, 0, 1000, Broken(5000)), group]);

        Assert.Equal(FlightCategory.NoGo, taf.FlightCategoryOf(group));
    }

    [Fact]
    public void FlightCategoryOf_AGroupStatingOnlyVisibility_TakesTheCloudsOfTheNearestPeriodThatStatesThem()
    {
        var group = Group(TafGroupKind.Becoming, 12, visibilityMeters: 9000);
        var taf = Forecast([
            Group(TafGroupKind.Base, 0, 9000, Broken(500)),
            Group(TafGroupKind.Becoming, 6, 9000, Broken(2000)),
            Group(TafGroupKind.Becoming, 9),
            group]);

        Assert.Equal(FlightCategory.Maybe, taf.FlightCategoryOf(group));
    }

    [Fact]
    public void FlightCategoryOf_CloudsThatAGroupStates_ReplaceTheEarlierOnesAsAWhole()
    {
        CloudLayer[] fewOnly = [new(CloudCoverage.Few, 300, null)];
        var group = Group(TafGroupKind.From, 6, clouds: fewOnly);
        var taf = Forecast([Group(TafGroupKind.Base, 0, 9000, Broken(500)), group]);

        Assert.Equal(FlightCategory.Go, taf.FlightCategoryOf(group));
    }

    [Fact]
    public void FlightCategoryOf_TheFirstPeriodWithNothingToTakeFromAnEarlierOne_IsJudgedOnWhatItStates()
    {
        var onlyClouds = Group(TafGroupKind.Base, 0, clouds: Broken(800));
        var nothing = Group(TafGroupKind.Base, 0);

        Assert.Equal(FlightCategory.NoGo, Forecast([onlyClouds]).FlightCategoryOf(onlyClouds));
        Assert.Null(Forecast([nothing]).FlightCategoryOf(nothing));
    }

    [Fact]
    public void FlightCategoryOf_AVariation_TakesWhatItDoesNotStateFromThePeriodItStartsIn()
    {
        var variation = Group(TafGroupKind.Temporary, 7, visibilityMeters: 3000);
        var taf = Forecast(
            [
                Group(TafGroupKind.Base, 0, 9000, Broken(500)),
                Group(TafGroupKind.Becoming, 6, clouds: Broken(2000)),
                Group(TafGroupKind.Becoming, 12, 9000, Broken(500))
            ],
            variation);

        // The clouds are those of the period from 06:00. The later period is not involved.
        Assert.Equal(FlightCategory.Maybe, taf.FlightCategoryOf(variation));
    }

    [Fact]
    public void FlightCategoryOf_OverlappingPeriods_TheLaterOneTakesWhatItDoesNotStateFromTheEarlierOne()
    {
        // Valid 14:00 to 20:00, and a second period valid 18:00 to 20:00 that only states clouds.
        var wide = new TafGroup(TafGroupKind.Base, null, Midnight.AddHours(14), Midnight.AddHours(20), null,
            null, null, null, 1000, null, Broken(5000), null, null);
        var narrow = new TafGroup(TafGroupKind.Becoming, null, Midnight.AddHours(18), Midnight.AddHours(20), null,
            null, null, null, null, null, Broken(2000), null, null);
        var variation = new TafGroup(TafGroupKind.Probable, 30, Midnight.AddHours(19), Midnight.AddHours(20), null,
            null, null, null, null, null, null, null, null);
        var taf = Forecast([wide, narrow], variation);

        Assert.Equal(FlightCategory.NoGo, taf.FlightCategoryOf(narrow)); // the visibility of the wide period
        Assert.Equal(FlightCategory.NoGo, taf.FlightCategoryOf(variation)); // starts in the narrow period
    }
}
