using WeatherApp.Api.Models.Domain.Observations;

namespace WeatherApp.Tests.Models.Domain.Observations;

public class MetarTests
{
    private const double RunwayHeading = 220;

    private static Metar WithWind(double? speedKnots, int? directionDegrees) =>
        new(null, null, null, null, null, null, null, null, speedKnots, directionDegrees, null, null);

    [Theory]
    [InlineData(220, 20, 0)] // straight down the runway: all headwind
    [InlineData(40, -20, 0)] // from behind: all tailwind
    [InlineData(310, 0, 20)] // 90 degrees to the right: all crosswind from the right
    [InlineData(130, 0, -20)] // 90 degrees to the left: all crosswind from the left
    [InlineData(250, 17.32, 10)] // 30 degrees to the right of the runway heading
    public void Components_WindAt20Knots_ProjectOntoTheRunway(int direction, double headwind, double crosswind)
    {
        var metar = WithWind(20, direction);

        Assert.Equal(headwind, metar.HeadwindKnots(RunwayHeading)!.Value, precision: 2);
        Assert.Equal(crosswind, metar.CrosswindKnots(RunwayHeading)!.Value, precision: 2);
    }

    [Theory]
    [InlineData(null, 220)]
    [InlineData(10.0, null)]
    public void Components_MissingWindSpeedOrDirection_AreNull(double? speed, int? direction)
    {
        var metar = WithWind(speed, direction);

        Assert.Null(metar.HeadwindKnots(RunwayHeading));
        Assert.Null(metar.CrosswindKnots(RunwayHeading));
    }
}
