using System.Net;
using System.Text;
using WeatherApp.Api.Clients;
using WeatherApp.Api.Exceptions;
using WeatherApp.Api.Models.Domain;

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
              "wind": { "speedKts": 9.0, "variable": true },
              "cloudLayersV2": [
                { "coverage": "bkn", "altitudeFt": 400.0, "ceiling": true },
                { "coverage": "xyz", "altitudeFt": 900.0, "ceiling": false }
              ]
            }
          }
        }
        """;

    [Fact]
    public async Task FetchAirportWeatherAsync_ValidResponse_MapsConditionsToMetar()
    {
        HttpRequestMessage? request = null;
        var client = CreateClient(r =>
        {
            request = r;
            return Json(HttpStatusCode.OK, ConditionsJson);
        });

        var result = await client.FetchAirportWeatherAsync(new Icao("ekch"), CancellationToken.None);

        Assert.Equal("/weather/report/EKCH", request!.RequestUri!.AbsolutePath);
        Assert.Equal(new DateTimeOffset(2026, 11, 30, 17, 51, 0, TimeSpan.Zero), result.ObservedAt);
        Assert.Equal("METAR EKCH 301751Z 19009KT", result.RawText);
        Assert.Equal(4.0, result.TemperatureCelsius);
        Assert.Equal(1028.0, result.PressureHectopascals);
        Assert.Equal(30.36, result.PressureInchesOfMercury);
        Assert.True(result.PressureReportedInHectopascals);
        Assert.Equal(6000.0, result.VisibilityMeters);
        Assert.Equal(3.73, result.VisibilityStatuteMiles);
        Assert.Equal(9.0, result.WindSpeedKnots);
        Assert.Null(result.WindDirectionDegrees);
        Assert.Equal(
            [new CloudLayer(CloudCoverage.Broken, 400.0, true), new CloudLayer(CloudCoverage.Unknown, 900.0, false)],
            result.CloudLayers);
    }

    [Fact]
    public async Task FetchAirportWeatherAsync_MissingValues_AreNullNotDefaulted()
    {
        var client = CreateClient(_ => Json(HttpStatusCode.OK, """{ "report": { "conditions": {} } }"""));

        var result = await client.FetchAirportWeatherAsync(new Icao("EKCH"), CancellationToken.None);

        Assert.Equal(
            new Metar(null, null, null, null, null, null, null, null, null, null, null),
            result);
    }

    [Fact]
    public async Task FetchAirportWeatherAsync_UnreadableObservationTime_IsNullNotAnError()
    {
        var client = CreateClient(_ => Json(
            HttpStatusCode.OK, """{ "report": { "conditions": { "dateIssued": "not a date" } } }"""));

        var result = await client.FetchAirportWeatherAsync(new Icao("EKCH"), CancellationToken.None);

        Assert.Null(result.ObservedAt);
    }

    [Theory]
    [InlineData("bkn", CloudCoverage.Broken)]
    [InlineData("CAVOK", CloudCoverage.Cavok)]
    [InlineData("xyz", CloudCoverage.Unknown)]
    public async Task FetchAirportWeatherAsync_CloudCoverage_MapsWithoutThrowing(string coverage, CloudCoverage expected)
    {
        var client = CreateClient(_ => Json(HttpStatusCode.OK, ConditionsWithLayer($"\"{coverage}\"", 500)));

        var result = await client.FetchAirportWeatherAsync(new Icao("EKCH"), CancellationToken.None);

        Assert.Equal(expected, result.CloudLayers!.Single().Coverage);
    }

    [Fact]
    public async Task FetchAirportWeatherAsync_MissingCloudCoverage_IsNull()
    {
        var client = CreateClient(_ => Json(HttpStatusCode.OK, ConditionsWithLayer("null", 500)));

        var result = await client.FetchAirportWeatherAsync(new Icao("EKCH"), CancellationToken.None);

        Assert.Null(result.CloudLayers!.Single().Coverage);
    }

    [Theory]
    [InlineData("cavok")]
    [InlineData("clr")]
    public async Task FetchAirportWeatherAsync_NoCloudCoverage_HasNoAltitude(string coverage)
    {
        var client = CreateClient(_ => Json(HttpStatusCode.OK, ConditionsWithLayer($"\"{coverage}\"", 0)));

        var result = await client.FetchAirportWeatherAsync(new Icao("EKCH"), CancellationToken.None);

        Assert.Null(result.CloudLayers!.Single().AltitudeFeet);
    }

    [Fact]
    public async Task FetchAirportWeatherAsync_NotFound_ThrowsAirportNotFound()
    {
        var client = CreateClient(_ => new HttpResponseMessage(HttpStatusCode.NotFound));

        await Assert.ThrowsAsync<AirportNotFoundException>(
            () => client.FetchAirportWeatherAsync(new Icao("EKCH"), CancellationToken.None));
    }

    [Fact]
    public async Task FetchAirportWeatherAsync_NoConditions_ThrowsWeatherNotAvailable()
    {
        var client = CreateClient(_ => Json(HttpStatusCode.OK, """{ "report": { "forecast": {} } }"""));

        await Assert.ThrowsAsync<WeatherNotAvailableException>(
            () => client.FetchAirportWeatherAsync(new Icao("EKKL"), CancellationToken.None));
    }

    [Fact]
    public async Task FetchAirportWeatherAsync_ServerError_ThrowsServiceUnavailable()
    {
        var client = CreateClient(_ => new HttpResponseMessage(HttpStatusCode.InternalServerError));

        await Assert.ThrowsAsync<WeatherServiceUnavailableException>(
            () => client.FetchAirportWeatherAsync(new Icao("EKCH"), CancellationToken.None));
    }

    [Fact]
    public async Task FetchAirportWeatherAsync_NetworkFailure_ThrowsServiceUnavailable()
    {
        var client = CreateClient(_ => throw new HttpRequestException("connection refused"));

        await Assert.ThrowsAsync<WeatherServiceUnavailableException>(
            () => client.FetchAirportWeatherAsync(new Icao("EKCH"), CancellationToken.None));
    }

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
