using System.Net;
using System.Text;
using WeatherApp.Api.Clients;
using WeatherApp.Api.Exceptions;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Domain.Conditions;
using WeatherApp.Api.Models.Domain.Forecasts;
using WeatherApp.Api.Models.Domain.Observations;

namespace WeatherApp.Tests.Clients;

public class WeatherApiClientTests
{
    private const string ConditionsJson = """
        {
          "report": {
            "conditions": {
              "text": "METAR EKCH 301751Z 19009KT",
              "dateIssued": "2026-11-30T17:51:00+0000",
              "tempC": 4.0,
              "pressureHg": 30.36,
              "pressureHpa": 1028.0,
              "reportedAsHpa": true,
              "visibility": { "distanceSm": 3.73, "distanceMeter": 6000.0 },
              "wind": { "speedKts": 9.0, "gustSpeedKts": 15.0, "variable": true },
              "cloudLayersV2": [
                { "coverage": "bkn", "altitudeFt": 400.0, "ceiling": true },
                { "coverage": "xyz", "altitudeFt": 900.0, "ceiling": false }
              ]
            }
          }
        }
        """;

    [Fact]
    public async Task FetchAirportReportAsync_ValidResponse_MapsConditionsToMetar()
    {
        HttpRequestMessage? request = null;
        var client = CreateClient(r =>
        {
            request = r;
            return Json(HttpStatusCode.OK, ConditionsJson);
        });

        var result = await client.FetchAirportReportAsync(new Icao("ekch"), CancellationToken.None);

        Assert.Equal("/weather/report/EKCH", request!.RequestUri!.AbsolutePath);
        Assert.Equal(new DateTimeOffset(2026, 11, 30, 17, 51, 0, TimeSpan.Zero), result.Metar!.ObservedAt);
        Assert.Equal("METAR EKCH 301751Z 19009KT", result.Metar!.RawText);
        Assert.Equal(4.0, result.Metar!.TemperatureCelsius);
        Assert.Equal(1028.0, result.Metar!.PressureHectopascals);
        Assert.Equal(30.36, result.Metar!.PressureInchesOfMercury);
        Assert.True(result.Metar!.PressureReportedInHectopascals);
        Assert.Equal(6000.0, result.Metar!.VisibilityMeters);
        Assert.Equal(3.73, result.Metar!.VisibilityStatuteMiles);
        Assert.Equal(9.0, result.Metar!.WindSpeedKnots);
        Assert.Equal(15.0, result.Metar!.WindGustKnots);
        Assert.Null(result.Metar!.WindDirectionDegrees);
        Assert.Equal(
            [new CloudLayer(CloudCoverage.Broken, 400.0, true), new CloudLayer(CloudCoverage.Unknown, 900.0, false)],
            result.Metar!.CloudLayers);
    }

    [Fact]
    public async Task FetchAirportReportAsync_MissingValues_AreNullNotDefaulted()
    {
        var client = CreateClient(_ => Json(HttpStatusCode.OK, """{ "report": { "conditions": {} } }"""));

        var result = await client.FetchAirportReportAsync(new Icao("EKCH"), CancellationToken.None);

        Assert.Equal(
            new Metar(null, null, null, null, null, null, null, null, null, null, null, null),
            result.Metar);
        Assert.Null(result.Taf);
    }

    [Fact]
    public async Task FetchAirportReportAsync_UnreadableObservationTime_IsNullNotAnError()
    {
        var client = CreateClient(_ => Json(
            HttpStatusCode.OK, """{ "report": { "conditions": { "dateIssued": "not a date" } } }"""));

        var result = await client.FetchAirportReportAsync(new Icao("EKCH"), CancellationToken.None);

        Assert.Null(result.Metar!.ObservedAt);
    }

    [Theory]
    [InlineData("bkn", CloudCoverage.Broken)]
    [InlineData("CAVOK", CloudCoverage.Cavok)]
    [InlineData("xyz", CloudCoverage.Unknown)]
    public async Task FetchAirportReportAsync_CloudCoverage_MapsWithoutThrowing(string coverage, CloudCoverage expected)
    {
        var client = CreateClient(_ => Json(HttpStatusCode.OK, ConditionsWithLayer($"\"{coverage}\"", 500)));

        var result = await client.FetchAirportReportAsync(new Icao("EKCH"), CancellationToken.None);

        Assert.Equal(expected, result.Metar!.CloudLayers!.Single().Coverage);
    }

    [Fact]
    public async Task FetchAirportReportAsync_MissingCloudCoverage_IsNull()
    {
        var client = CreateClient(_ => Json(HttpStatusCode.OK, ConditionsWithLayer("null", 500)));

        var result = await client.FetchAirportReportAsync(new Icao("EKCH"), CancellationToken.None);

        Assert.Null(result.Metar!.CloudLayers!.Single().Coverage);
    }

    [Theory]
    [InlineData("cavok")]
    [InlineData("clr")]
    public async Task FetchAirportReportAsync_NoCloudCoverage_HasNoAltitude(string coverage)
    {
        var client = CreateClient(_ => Json(HttpStatusCode.OK, ConditionsWithLayer($"\"{coverage}\"", 0)));

        var result = await client.FetchAirportReportAsync(new Icao("EKCH"), CancellationToken.None);

        Assert.Null(result.Metar!.CloudLayers!.Single().AltitudeFeet);
    }

    [Fact]
    public async Task FetchAirportReportAsync_NotFound_ThrowsAirportNotFound()
    {
        var client = CreateClient(_ => new HttpResponseMessage(HttpStatusCode.NotFound));

        await Assert.ThrowsAsync<AirportNotFoundException>(
            () => client.FetchAirportReportAsync(new Icao("EKCH"), CancellationToken.None));
    }

    [Fact]
    public async Task FetchAirportReportAsync_NoConditions_ReturnsNoMetar()
    {
        var client = CreateClient(_ => Json(HttpStatusCode.OK, """{ "report": { "forecast": {} } }"""));

        var result = await client.FetchAirportReportAsync(new Icao("EKKL"), CancellationToken.None);

        Assert.Null(result.Metar);
    }

    [Fact]
    public async Task FetchAirportReportAsync_ServerError_ThrowsServiceUnavailable()
    {
        var client = CreateClient(_ => new HttpResponseMessage(HttpStatusCode.InternalServerError));

        await Assert.ThrowsAsync<WeatherServiceUnavailableException>(
            () => client.FetchAirportReportAsync(new Icao("EKCH"), CancellationToken.None));
    }

    [Fact]
    public async Task FetchAirportReportAsync_NetworkFailure_ThrowsServiceUnavailable()
    {
        var client = CreateClient(_ => throw new HttpRequestException("connection refused"));

        await Assert.ThrowsAsync<WeatherServiceUnavailableException>(
            () => client.FetchAirportReportAsync(new Icao("EKCH"), CancellationToken.None));
    }

    private const string ForecastJson = """
        {
          "report": {
            "forecast": {
              "text": "TAF EKCH 301727Z 3018/0118 20010KT 9000 BKN007 PROB40 TEMPO 3018/3021 3000 -SHSN BECMG 0109/0111 SCT008",
              "ident": "ekch",
              "dateIssued": "2026-11-30T17:27:00+0000",
              "period": { "dateStart": "2026-11-30T18:00:00+0000", "dateEnd": "2026-12-01T18:00:00+0000" },
              "conditions": [
                {
                  "text": "BECMG 0109/0111 SCT008",
                  "period": { "dateStart": "2026-12-01T09:00:00+0000", "dateEnd": "2026-12-01T18:00:00+0000" },
                  "flightRules": "vfr",
                  "wind": { "speedKts": 10.0, "gustSpeedKts": 20.0, "direction": 200, "variable": false },
                  "visibility": { "distanceMeter": 9000.0, "distanceSm": 5.59 },
                  "cloudLayersV2": [ { "coverage": "sct", "altitudeFt": 800.0, "ceiling": false } ],
                  "weather": []
                },
                {
                  "text": "301727Z 3018/0118 20010KT 9000 BKN007",
                  "period": { "dateStart": "2026-11-30T18:00:00+0000", "dateEnd": "2026-12-01T09:00:00+0000" },
                  "flightRules": "ifr",
                  "cloudLayersV2": [ { "coverage": "bkn", "altitudeFt": 700.0, "ceiling": true } ]
                },
                {
                  "text": "PROB40 TEMPO 3018/3021 3000 -SHSN",
                  "period": { "dateStart": "2026-11-30T18:00:00+0000", "dateEnd": "2026-11-30T21:00:00+0000" },
                  "weather": [ "light snow showers" ]
                }
              ]
            }
          }
        }
        """;

    [Fact]
    public async Task FetchAirportReportAsync_Forecast_MapsTheTafWithGroupsOrderedAndSplit()
    {
        var client = CreateClient(_ => Json(HttpStatusCode.OK, ForecastJson));

        var taf = (await client.FetchAirportReportAsync(new Icao("EKCH"), CancellationToken.None)).Taf!;

        Assert.Equal("ekch", taf.Station);
        Assert.Equal(new DateTimeOffset(2026, 11, 30, 17, 27, 0, TimeSpan.Zero), taf.IssuedAt);
        Assert.Equal(new DateTimeOffset(2026, 11, 30, 18, 0, 0, TimeSpan.Zero), taf.ValidFrom);
        Assert.Equal(new DateTimeOffset(2026, 12, 1, 18, 0, 0, TimeSpan.Zero), taf.ValidTo);
        Assert.StartsWith("TAF EKCH 301727Z", taf.RawText);

        // The groups arrive out of order: the timeline holds base and becoming, in time order.
        Assert.Equal([TafGroupKind.Base, TafGroupKind.Becoming], taf.Periods.Select(group => group.Kind));
        Assert.Equal(
            [new DateTimeOffset(2026, 11, 30, 18, 0, 0, TimeSpan.Zero), new DateTimeOffset(2026, 12, 1, 9, 0, 0, TimeSpan.Zero)],
            taf.Periods.Select(group => group.ValidFrom));

        var becoming = taf.Periods[1];
        Assert.Equal(FlightRules.Vfr, becoming.FlightRules);
        Assert.Equal(10.0, becoming.WindSpeedKnots);
        Assert.Equal(200, becoming.WindDirectionDegrees);
        Assert.Equal(20.0, becoming.WindGustKnots);
        Assert.Equal(9000.0, becoming.VisibilityMeters);
        Assert.Equal(5.59, becoming.VisibilityStatuteMiles);
        Assert.Equal([new CloudLayer(CloudCoverage.Scattered, 800.0, false)], becoming.CloudLayers);

        // Values a group does not state are null.
        Assert.Null(taf.Periods[0].WindSpeedKnots);

        var variation = Assert.Single(taf.Variations);
        Assert.Equal(TafGroupKind.Probable, variation.Kind);
        Assert.Equal(40, variation.ProbabilityPercent);
        Assert.Equal(["light snow showers"], variation.Weather);
    }

    [Theory]
    [InlineData("301727Z 3018/0118 20010KT 9000 BKN007", TafGroupKind.Base, null)]
    [InlineData("FM011400 20010KT 9999 SCT030", TafGroupKind.From, null)]
    [InlineData("BECMG 0109/0111 SCT008", TafGroupKind.Becoming, null)]
    [InlineData("TEMPO 3018/0109 2000 BR BKN003", TafGroupKind.Temporary, null)]
    [InlineData("PROB30 0102/0106 -RA", TafGroupKind.Probable, 30)]
    [InlineData("PROB40 TEMPO 0102/0110 4000 BR", TafGroupKind.Probable, 40)]
    public async Task FetchAirportReportAsync_ForecastGroup_KindComesFromHowTheGroupStarts(
        string text, TafGroupKind kind, int? probability)
    {
        var client = CreateClient(_ => Json(HttpStatusCode.OK, ForecastWithGroup($$"""{ "text": "{{text}}" }""")));

        var taf = (await client.FetchAirportReportAsync(new Icao("EKCH"), CancellationToken.None)).Taf!;

        var group = taf.Periods.Concat(taf.Variations).Single();
        Assert.Equal(kind, group.Kind);
        Assert.Equal(probability, group.ProbabilityPercent);
    }

    [Theory]
    [InlineData("vfr", FlightRules.Vfr)]
    [InlineData("LIFR", FlightRules.Lifr)]
    [InlineData("xyz", FlightRules.Unknown)]
    public async Task FetchAirportReportAsync_ForecastFlightRules_MapsWithoutThrowing(string flightRules, FlightRules expected)
    {
        var client = CreateClient(_ => Json(
            HttpStatusCode.OK, ForecastWithGroup($$"""{ "text": "TEMPO 3018/0109", "flightRules": "{{flightRules}}" }""")));

        var taf = (await client.FetchAirportReportAsync(new Icao("EKCH"), CancellationToken.None)).Taf!;

        Assert.Equal(expected, taf.Variations.Single().FlightRules);
    }

    [Fact]
    public async Task FetchAirportReportAsync_ForecastWithoutGroups_HasEmptyLists()
    {
        var client = CreateClient(_ => Json(HttpStatusCode.OK, """{ "report": { "forecast": { "ident": "ekch" } } }"""));

        var taf = (await client.FetchAirportReportAsync(new Icao("EKCH"), CancellationToken.None)).Taf!;

        Assert.Empty(taf.Periods);
        Assert.Empty(taf.Variations);
    }

    private static string ForecastWithGroup(string groupJson) =>
        $$"""{ "report": { "forecast": { "conditions": [ {{groupJson}} ] } } }""";

    private static string ConditionsWithLayer(string coverageJson, double altitudeFeet) =>
        $$"""
        { "report": { "conditions": { "cloudLayersV2": [ { "coverage": {{coverageJson}}, "altitudeFt": {{altitudeFeet}} } ] } } }
        """;

    private static WeatherApiClient CreateClient(Func<HttpRequestMessage, HttpResponseMessage> respond) =>
        new(new HttpClient(new StubHandler(respond)) { BaseAddress = new Uri("https://weather.test/") });

    private static HttpResponseMessage Json(HttpStatusCode status, string json) =>
        new(status) { Content = new StringContent(json, Encoding.UTF8, "application/json") };

    private sealed class StubHandler(Func<HttpRequestMessage, HttpResponseMessage> respond) : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request, CancellationToken cancellationToken) =>
            Task.FromResult(respond(request));
    }
}
