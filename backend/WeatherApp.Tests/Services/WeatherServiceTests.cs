using NSubstitute;
using WeatherApp.Api.Clients;
using WeatherApp.Api.Clients.Dtos;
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
    public async Task GetAirportWeatherAsync_FullConditions_MapsAllValues()
    {
        Returns(new ConditionsDto(
            Text: "METAR EKCH 301751Z 19009KT 6000 BKN004 04/04 Q1028",
            DateIssued: "2026-11-30T17:51:00+0000",
            TempC: 4.0,
            PressureHpa: 1028.0,
            PressureHg: 30.36,
            ReportedAsHpa: true,
            Visibility: new VisibilityDto(6000.0, 3.73),
            Wind: new WindDto(9.0, 190),
            CloudLayersV2: [new CloudLayerDto("bkn", 400.0, true)]));

        var result = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        Assert.Equal("EKCH", result.Icao);
        Assert.Equal(new DateTimeOffset(2026, 11, 30, 17, 51, 0, TimeSpan.Zero), result.ObservedAt);
        Assert.Equal("METAR EKCH 301751Z 19009KT 6000 BKN004 04/04 Q1028", result.RawMetar);
        Assert.Equal(new Temperature(4.0), result.Temperature);
        Assert.Equal(new Pressure(1028.0, 30.36, true), result.Pressure);
        Assert.Equal(new Visibility(6000.0, 3.73), result.Visibility);
        Assert.Equal(new Wind(9.0, 190), result.Wind);
        Assert.Equal([new CloudLayer(CloudCoverage.Broken, 400.0, true)], result.CloudLayers);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_MissingValues_AreNullNotDefaulted()
    {
        Returns(new ConditionsDto(null, null, null, null, null, null, null, null, null));

        var result = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        Assert.Equal("EKCH", result.Icao);
        Assert.Null(result.ObservedAt);
        Assert.Null(result.RawMetar);
        Assert.Null(result.Temperature);
        Assert.Null(result.Pressure);
        Assert.Null(result.Visibility);
        Assert.Null(result.Wind);
        Assert.Null(result.CloudLayers);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_UnreadableObservationTime_IsNullNotAnError()
    {
        Returns(new ConditionsDto(null, "not a date", null, null, null, null, null, null, null));

        var result = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        Assert.Null(result.ObservedAt);
    }

    [Theory]
    [InlineData("bkn", CloudCoverage.Broken)]
    [InlineData("CAVOK", CloudCoverage.Cavok)]
    [InlineData("xyz", CloudCoverage.Unknown)]
    [InlineData(null, null)]
    public async Task GetAirportWeatherAsync_CloudCoverage_MapsWithoutThrowing(string? coverage, CloudCoverage? expected)
    {
        Returns(new ConditionsDto(null, null, null, null, null, null, null, null, [new CloudLayerDto(coverage, null, null)]));

        var result = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        Assert.Equal(expected, result.CloudLayers!.Single().Coverage);
    }

    [Theory]
    [InlineData("cavok")]
    [InlineData("clr")]
    public async Task GetAirportWeatherAsync_NoCloudCoverage_HasNoAltitude(string coverage)
    {
        Returns(new ConditionsDto(null, null, null, null, null, null, null, null, [new CloudLayerDto(coverage, 0.0, false)]));

        var result = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        Assert.Null(result.CloudLayers!.Single().AltitudeFeet);
    }

    private void Returns(ConditionsDto conditions) =>
        _client.FetchAirportWeatherAsync(_icao, Arg.Any<CancellationToken>()).Returns(conditions);
}
