using NSubstitute;
using WeatherApp.Api.Exceptions;
using WeatherApp.Api.Clients;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Responses;
using WeatherApp.Api.Services;

namespace WeatherApp.Tests.Services;

public class WeatherServiceTests
{
    private readonly IWeatherApiClient _client = Substitute.For<IWeatherApiClient>();
    private readonly WeatherService _service;
    private readonly Icao _icao = new("EKCH");

    public WeatherServiceTests()
    {
        _service = new WeatherService(_client);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_FullMetar_MapsAllValues()
    {
        var observedAt = new DateTimeOffset(2026, 11, 30, 17, 51, 0, TimeSpan.Zero);
        CloudLayer[] layers = [new(CloudCoverage.Broken, 400.0, true)];
        Returns(new Metar(
            ObservedAt: observedAt,
            RawText: "METAR EKCH 301751Z 19009KT 6000 BKN004 04/04 Q1028",
            TemperatureCelsius: 4.0,
            PressureHectopascals: 1028.0,
            PressureInchesOfMercury: 30.36,
            PressureReportedInHectopascals: true,
            VisibilityMeters: 6000.0,
            VisibilityStatuteMiles: 3.73,
            WindSpeedKnots: 9.0,
            WindDirectionDegrees: 190,
            WindGustKnots: 15.0,
            CloudLayers: layers));

        var result = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        Assert.Equal("EKCH", result.Icao);
        Assert.Equal(observedAt, result.Metar!.ObservedAt);
        Assert.Equal("METAR EKCH 301751Z 19009KT 6000 BKN004 04/04 Q1028", result.Metar!.RawMetar);
        Assert.Equal(new Temperature(4.0), result.Metar!.Temperature);
        Assert.Equal(new Pressure(1028.0, 30.36, true), result.Metar!.Pressure);
        Assert.Equal(new Visibility(6000.0, 3.73), result.Metar!.Visibility);
        Assert.Equal(new Wind(9.0, 190), result.Metar!.Wind);
        Assert.Equal(220, result.Metar!.WindComponents!.RunwayHeadingDegrees);
        Assert.Equal(layers, result.Metar!.CloudLayers);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_MissingValues_AreNullNotDefaulted()
    {
        Returns(new Metar(null, null, null, null, null, null, null, null, null, null, null, null));

        var result = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        Assert.Equal("EKCH", result.Icao);
        Assert.Null(result.Metar!.ObservedAt);
        Assert.Null(result.Metar!.RawMetar);
        Assert.Null(result.Metar!.Temperature);
        Assert.Null(result.Metar!.Pressure);
        Assert.Null(result.Metar!.Visibility);
        Assert.Null(result.Metar!.Wind);
        Assert.Null(result.Metar!.WindComponents);
        Assert.Null(result.Metar!.CloudLayers);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_Wind_ReturnsComponentsForTheFixedRunwayHeading()
    {
        Returns(new Metar(null, null, null, null, null, null, null, null, 10.0, 250, null, null));

        var result = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        var components = result.Metar!.WindComponents!;
        Assert.Equal(220, components.RunwayHeadingDegrees);
        Assert.Equal(8.66, components.HeadwindKnots!.Value, precision: 2);
        Assert.Equal(5.0, components.CrosswindKnots!.Value, precision: 2);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_NoMetar_ThrowsWeatherNotAvailable()
    {
        _client.FetchAirportReportAsync(_icao, Arg.Any<CancellationToken>())
            .Returns(new AirportReport(null, null));

        await Assert.ThrowsAsync<WeatherNotAvailableException>(
            () => _service.GetAirportWeatherAsync(_icao, CancellationToken.None));
    }

    private void Returns(Metar metar) =>
        _client.FetchAirportReportAsync(_icao, Arg.Any<CancellationToken>()).Returns(new AirportReport(metar, null));
}
