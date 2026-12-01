using System.Net;
using System.Text;
using WeatherApp.Api.Clients;
using WeatherApp.Api.Exceptions;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Clients.Dtos;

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
    public async Task FetchAirportWeatherAsync_ValidResponse_DeserialisesConditions()
    {
        HttpRequestMessage? request = null;
        var client = CreateClient(r =>
        {
            request = r;
            return Json(HttpStatusCode.OK, ConditionsJson);
        });

        var result = await client.FetchAirportWeatherAsync(new Icao("ekch"), CancellationToken.None);

        Assert.Equal("/weather/report/EKCH", request!.RequestUri!.AbsolutePath);
        Assert.Equal("METAR EKCH 301751Z 19009KT", result.Text);
        Assert.Equal("2026-11-30T17:51:00+0000", result.DateIssued);
        Assert.Equal(4.0, result.TempC);
        Assert.Equal(1028.0, result.PressureHpa);
        Assert.Equal(30.36, result.PressureHg);
        Assert.True(result.ReportedAsHpa);
        Assert.Equal(new VisibilityDto(6000.0, 3.73), result.Visibility);
        Assert.Equal(new WindDto(9.0, null), result.Wind);
        Assert.Equal(
            [new CloudLayerDto("bkn", 400.0, true), new CloudLayerDto("xyz", 900.0, false)],
            result.CloudLayersV2);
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
