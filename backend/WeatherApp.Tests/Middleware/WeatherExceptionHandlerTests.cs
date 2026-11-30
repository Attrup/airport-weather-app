using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging.Abstractions;
using WeatherApp.Api.Exceptions;
using WeatherApp.Api.Middleware;
using WeatherApp.Api.Models.Domain;

namespace WeatherApp.Tests.Middleware;

public class WeatherExceptionHandlerTests
{
    private readonly WeatherExceptionHandler _handler = new(NullLogger<WeatherExceptionHandler>.Instance);

    public static TheoryData<Exception, int> ExceptionStatusCodes => new()
    {
        { new InvalidIcaoException("bad"), StatusCodes.Status400BadRequest },
        { new AirportNotFoundException(new Icao("XXXX")), StatusCodes.Status404NotFound },
        { new WeatherNotAvailableException(new Icao("EKKL")), StatusCodes.Status204NoContent },
        { new WeatherServiceUnavailableException("down"), StatusCodes.Status503ServiceUnavailable }
    };

    [Theory]
    [MemberData(nameof(ExceptionStatusCodes))]
    public async Task TryHandleAsync_WeatherAppException_SetsMatchingStatusCode(Exception exception, int expected)
    {
        var context = CreateContext();

        var handled = await _handler.TryHandleAsync(context, exception, CancellationToken.None);

        Assert.True(handled);
        Assert.Equal(expected, context.Response.StatusCode);
    }

    [Fact]
    public async Task TryHandleAsync_AirportNotFound_WritesProblemWithCode()
    {
        var context = CreateContext();

        await _handler.TryHandleAsync(
            context, new AirportNotFoundException(new Icao("XXXX")), CancellationToken.None);

        context.Response.Body.Position = 0;
        using var body = await JsonDocument.ParseAsync(context.Response.Body);
        Assert.Equal("airport-not-found", body.RootElement.GetProperty("code").GetString());
    }

    [Fact]
    public async Task TryHandleAsync_UnexpectedException_IsNotHandled()
    {
        var handled = await _handler.TryHandleAsync(
            CreateContext(), new InvalidOperationException(), CancellationToken.None);

        Assert.False(handled);
    }

    private static DefaultHttpContext CreateContext() =>
        new() { Response = { Body = new MemoryStream() } };
}
