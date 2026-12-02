using WeatherApp.Api.Models.Domain.Conditions;

namespace WeatherApp.Tests.Models.Domain.Conditions;

public class FlightCategoryRulesTests
{
    private static CloudLayer Layer(CloudCoverage coverage, double? altitudeFeet) => new(coverage, altitudeFeet, null);

    private static readonly CloudLayer[] ClearSky = [Layer(CloudCoverage.SkyClear, null)];

    [Theory]
    [InlineData(0, FlightCategory.NoGo)]
    [InlineData(1499, FlightCategory.NoGo)]
    [InlineData(1500, FlightCategory.Maybe)]
    [InlineData(4999, FlightCategory.Maybe)]
    [InlineData(5000, FlightCategory.Go)]
    [InlineData(9999, FlightCategory.Go)]
    public void Visibility_IsJudgedInMeters(double meters, FlightCategory expected)
    {
        Assert.Equal(expected, FlightCategoryRules.Categorise(meters, ClearSky));
    }

    [Theory]
    [InlineData(CloudCoverage.Broken, 999, FlightCategory.NoGo)]
    [InlineData(CloudCoverage.Broken, 1000, FlightCategory.Maybe)]
    [InlineData(CloudCoverage.Overcast, 2999, FlightCategory.Maybe)]
    [InlineData(CloudCoverage.Overcast, 3000, FlightCategory.Go)]
    public void CloudBase_OfABrokenOrOvercastLayer_IsJudgedInFeet(
        CloudCoverage coverage, double feet, FlightCategory expected)
    {
        Assert.Equal(expected, FlightCategoryRules.Categorise(10000, [Layer(coverage, feet)]));
    }

    [Fact]
    public void Clouds_OtherThanBrokenOrOvercast_AreIgnored()
    {
        CloudLayer[] layers =
        [
            Layer(CloudCoverage.Few, 200),
            Layer(CloudCoverage.Scattered, 500),
            Layer(CloudCoverage.VerticalVisibility, 300)
        ];

        Assert.Equal(FlightCategory.Go, FlightCategoryRules.Categorise(10000, layers));
        Assert.Equal(FlightCategory.Go, FlightCategoryRules.Categorise(10000, []));
    }

    [Fact]
    public void Clouds_TheLowestBrokenOrOvercastLayerDecides()
    {
        CloudLayer[] layers = [Layer(CloudCoverage.Broken, 5000), Layer(CloudCoverage.Overcast, 800)];

        Assert.Equal(FlightCategory.NoGo, FlightCategoryRules.Categorise(10000, layers));
    }

    [Theory]
    [InlineData(10000, 800, FlightCategory.NoGo)] // the clouds are worse
    [InlineData(1000, 5000, FlightCategory.NoGo)] // the visibility is worse
    [InlineData(4000, 2000, FlightCategory.Maybe)] // both are Maybe
    [InlineData(4000, 5000, FlightCategory.Maybe)] // the visibility is worse
    [InlineData(10000, 2000, FlightCategory.Maybe)] // the clouds are worse
    public void Category_IsTheWorseOfTheCloudsAndTheVisibility(
        double meters, double cloudBaseFeet, FlightCategory expected)
    {
        Assert.Equal(expected, FlightCategoryRules.Categorise(meters, [Layer(CloudCoverage.Broken, cloudBaseFeet)]));
    }

    [Theory]
    [InlineData(10000, FlightCategory.Go)]
    [InlineData(3000, FlightCategory.Maybe)]
    [InlineData(1000, FlightCategory.NoGo)]
    public void MissingClouds_AreJudgedOnTheVisibilityAlone(double meters, FlightCategory expected)
    {
        Assert.Equal(expected, FlightCategoryRules.Categorise(meters, null));
    }

    [Theory]
    [InlineData(500, FlightCategory.NoGo)]
    [InlineData(2000, FlightCategory.Maybe)]
    [InlineData(5000, FlightCategory.Go)]
    public void MissingVisibility_IsJudgedOnTheCloudsAlone(double cloudBaseFeet, FlightCategory expected)
    {
        Assert.Equal(expected, FlightCategoryRules.Categorise(null, [Layer(CloudCoverage.Overcast, cloudBaseFeet)]));
    }

    [Fact]
    public void ALayerWithoutAnAltitude_CannotBeJudged()
    {
        CloudLayer[] withoutAltitude = [Layer(CloudCoverage.Broken, null)];

        Assert.Equal(FlightCategory.Maybe, FlightCategoryRules.Categorise(3000, withoutAltitude));
        Assert.Null(FlightCategoryRules.Categorise(null, withoutAltitude));
        Assert.Equal(
            FlightCategory.NoGo,
            FlightCategoryRules.Categorise(null, [.. withoutAltitude, Layer(CloudCoverage.Overcast, 800)]));
    }

    [Fact]
    public void WithoutCloudsAndVisibility_ThereIsNoCategory()
    {
        Assert.Null(FlightCategoryRules.Categorise(null, null));
    }
}
