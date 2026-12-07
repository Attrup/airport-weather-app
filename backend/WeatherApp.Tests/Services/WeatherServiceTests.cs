using Microsoft.Extensions.Time.Testing;
using NSubstitute;
using WeatherApp.Api.Caching;
using WeatherApp.Api.Clients;
using WeatherApp.Api.Exceptions;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Domain.Conditions;
using WeatherApp.Api.Models.Domain.Forecasts;
using WeatherApp.Api.Models.Domain.Observations;
using WeatherApp.Api.Models.Responses;
using WeatherApp.Api.Models.Responses.Conditions;
using WeatherApp.Api.Services;

namespace WeatherApp.Tests.Services;

public class WeatherServiceTests
{
    private readonly IWeatherApiClient _client = Substitute.For<IWeatherApiClient>();
    private readonly FakeTimeProvider _time = new();
    private readonly TtlLfuCache<Icao, AirportWeatherResponse> _cache;
    private readonly WeatherService _service;
    private readonly Icao _icao = new("EKCH");

    public WeatherServiceTests()
    {
        _cache = new TtlLfuCache<Icao, AirportWeatherResponse>(
            new TtlLfuCacheOptions(TimeSpan.FromMinutes(30), MaxEntries: 5), _time);
        _service = new WeatherService(_client, _cache);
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
        Assert.Equal(new Wind(9.0, 190, 15.0), result.Metar!.Wind);
        Assert.Equal(220, result.RunwayHeadingDegrees);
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
        Assert.Null(result.Metar!.FlightCategory);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_Metar_HasTheFlightCategoryOfItsCloudsAndVisibility()
    {
        Returns(new Metar(null, null, null, null, null, null, 6000.0, null, null, null, null,
            [new CloudLayer(CloudCoverage.Broken, 400.0, true)]));

        var result = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        Assert.Equal(FlightCategory.NoGo, result.Metar!.FlightCategory);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_Wind_ReturnsComponentsForTheFixedRunwayHeading()
    {
        Returns(new Metar(null, null, null, null, null, null, null, null, 10.0, 250, null, null));

        var result = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        var components = result.Metar!.WindComponents!;
        Assert.Equal(220, result.RunwayHeadingDegrees);
        Assert.Equal(8.66, components.HeadwindKnots!.Value, precision: 2);
        Assert.Equal(5.0, components.CrosswindKnots!.Value, precision: 2);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_Forecast_MapsPeriodsAndVariations()
    {
        var issuedAt = new DateTimeOffset(2026, 11, 30, 17, 27, 0, TimeSpan.Zero);
        var from = new DateTimeOffset(2026, 11, 30, 18, 0, 0, TimeSpan.Zero);
        var to = new DateTimeOffset(2026, 12, 1, 18, 0, 0, TimeSpan.Zero);
        CloudLayer[] layers = [new(CloudCoverage.Broken, 700.0, true)];
        var period = new TafGroup(
            TafGroupKind.Base, null, from, to, FlightRules.Ifr,
            WindSpeedKnots: 10.0, WindDirectionDegrees: 200, WindGustKnots: 20.0,
            VisibilityMeters: 9000.0, VisibilityStatuteMiles: 5.59,
            CloudLayers: layers, Weather: ["mist"], RawText: "301727Z 3018/0118 20010G20KT 9000 BR BKN007");
        var variation = StatingNothing(TafGroupKind.Probable, probability: 40);
        ReturnsReport(new AirportReport(null, new Taf("EKCH", issuedAt, from, to, "TAF EKCH ...", [period], [variation])));

        var taf = (await _service.GetAirportWeatherAsync(_icao, CancellationToken.None)).Taf!;

        Assert.Equal("EKCH", taf.Station);
        Assert.Equal(issuedAt, taf.IssuedAt);
        Assert.Equal(from, taf.ValidFrom);
        Assert.Equal(to, taf.ValidTo);
        Assert.Equal("TAF EKCH ...", taf.RawTaf);

        var mapped = Assert.Single(taf.Periods);
        Assert.Equal(TafGroupKind.Base, mapped.Kind);
        Assert.Equal(FlightRules.Ifr, mapped.FlightRules);
        Assert.Equal(new Wind(10.0, 200, 20.0), mapped.Wind);
        Assert.Equal(new Visibility(9000.0, 5.59), mapped.Visibility);
        Assert.Equal(layers, mapped.CloudLayers);
        Assert.Equal(["mist"], mapped.Weather);
        Assert.Equal("301727Z 3018/0118 20010G20KT 9000 BR BKN007", mapped.RawText);

        var mappedVariation = Assert.Single(taf.Variations);
        Assert.Equal(TafGroupKind.Probable, mappedVariation.Kind);
        Assert.Equal(40, mappedVariation.ProbabilityPercent);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_Forecast_GivesEachGroupItsFlightCategory()
    {
        var period = new TafGroup(
            TafGroupKind.Base, null, null, null, null, null, null, null, 9000.0, null,
            [new CloudLayer(CloudCoverage.Broken, 2000.0, true)], null, null);
        var variation = new TafGroup(
            TafGroupKind.Temporary, null, null, null, null, null, null, null, 1000.0, null, null, null, null);
        ReturnsReport(new AirportReport(null, new Taf(null, null, null, null, null, [period], [variation])));

        var taf = (await _service.GetAirportWeatherAsync(_icao, CancellationToken.None)).Taf!;

        Assert.Equal(FlightCategory.Maybe, taf.Periods.Single().FlightCategory);
        Assert.Equal(FlightCategory.NoGo, taf.Variations.Single().FlightCategory);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_ForecastGroupStatingNothing_HasNullValues()
    {
        ReturnsReport(new AirportReport(null, new Taf(null, null, null, null, null, [StatingNothing(TafGroupKind.Becoming)], [])));

        var group = (await _service.GetAirportWeatherAsync(_icao, CancellationToken.None)).Taf!.Periods.Single();

        Assert.Null(group.FlightRules);
        Assert.Null(group.Wind);
        Assert.Null(group.Visibility);
        Assert.Null(group.CloudLayers);
        Assert.Null(group.FlightCategory);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_NoMetar_OmitsTheMetarAndKeepsTheForecast()
    {
        ReturnsReport(new AirportReport(null, new Taf("EKAH", null, null, null, null, [], [])));

        var result = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        Assert.Null(result.Metar);
        Assert.Equal("EKAH", result.Taf!.Station);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_NoMetarAndNoForecast_ReturnsAnEmptyResponse()
    {
        ReturnsReport(new AirportReport(null, null));

        var result = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        Assert.Equal("EKCH", result.Icao);
        Assert.Null(result.Metar);
        Assert.Null(result.Taf);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_RepeatedRequest_IsServedFromTheCache()
    {
        ReturnsReport(new AirportReport(null, null));

        var first = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);
        var second = await _service.GetAirportWeatherAsync(new Icao(" ekch "), CancellationToken.None);

        Assert.Same(first, second);
        await _client.Received(1).FetchAirportReportAsync(_icao, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task GetAirportWeatherAsync_DifferentAirports_AreCachedSeparately()
    {
        _client.FetchAirportReportAsync(Arg.Any<Icao>(), Arg.Any<CancellationToken>())
            .Returns(new AirportReport(null, null));

        var ekch = await _service.GetAirportWeatherAsync(new Icao("EKCH"), CancellationToken.None);
        var egll = await _service.GetAirportWeatherAsync(new Icao("EGLL"), CancellationToken.None);

        Assert.Equal("EKCH", ekch.Icao);
        Assert.Equal("EGLL", egll.Icao);
        await _client.Received(2).FetchAirportReportAsync(Arg.Any<Icao>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task GetAirportWeatherAsync_AfterTheCacheExpires_FetchesAgain()
    {
        ReturnsReport(new AirportReport(null, null));

        await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);
        _time.Advance(TimeSpan.FromMinutes(30));
        await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        await _client.Received(2).FetchAirportReportAsync(_icao, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task GetAirportWeatherAsync_WhenTheFetchFails_DoesNotCacheTheFailure()
    {
        _client.FetchAirportReportAsync(_icao, Arg.Any<CancellationToken>()).Returns(
            Task.FromException<AirportReport>(new WeatherServiceUnavailableException("down")),
            Task.FromResult(new AirportReport(null, null)));

        await Assert.ThrowsAsync<WeatherServiceUnavailableException>(
            () => _service.GetAirportWeatherAsync(_icao, CancellationToken.None));
        var result = await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);

        Assert.Equal("EKCH", result.Icao);
    }

    [Fact]
    public async Task GetAirportWeatherAsync_ServicesSharingTheCache_FetchOnlyOnce()
    {
        ReturnsReport(new AirportReport(null, null));
        var otherRequestsService = new WeatherService(_client, _cache);

        await _service.GetAirportWeatherAsync(_icao, CancellationToken.None);
        await otherRequestsService.GetAirportWeatherAsync(_icao, CancellationToken.None);

        await _client.Received(1).FetchAirportReportAsync(_icao, Arg.Any<CancellationToken>());
    }

    private static TafGroup StatingNothing(TafGroupKind kind, int? probability = null) =>
        new(kind, probability, null, null, null, null, null, null, null, null, null, null, null);

    private void ReturnsReport(AirportReport report) =>
        _client.FetchAirportReportAsync(_icao, Arg.Any<CancellationToken>()).Returns(report);

    private void Returns(Metar metar) => ReturnsReport(new AirportReport(metar, null));
}
