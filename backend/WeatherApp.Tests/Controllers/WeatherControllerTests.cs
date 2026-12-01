using Microsoft.AspNetCore.Mvc;
using NSubstitute;
using WeatherApp.Api.Controllers;
using WeatherApp.Api.Exceptions;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Responses;
using WeatherApp.Api.Services;

namespace WeatherApp.Tests.Controllers;

public class WeatherControllerTests
{
    private readonly IWeatherService _weatherService = Substitute.For<IWeatherService>();
    private readonly WeatherController _controller;

    public WeatherControllerTests()
    {
        _controller = new WeatherController(_weatherService);
    }

    [Fact]
    public async Task Airport_ValidIcao_ReturnsOkWithServiceResponse()
    {
        var expected = new AirportWeatherResponse("EKCH", null, null, null, null, null, null, null, null);
        _weatherService
            .GetAirportWeatherAsync(new Icao("EKCH"), Arg.Any<CancellationToken>())
            .Returns(expected);

        var result = await _controller.Airport(" ekch ", CancellationToken.None);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        Assert.Same(expected, ok.Value);
    }

    [Fact]
    public async Task Airport_InvalidIcao_ThrowsWithoutCallingService()
    {
        await Assert.ThrowsAsync<InvalidIcaoException>(
            () => _controller.Airport("EK1H", CancellationToken.None));

        await _weatherService.DidNotReceiveWithAnyArgs()
            .GetAirportWeatherAsync(default!, default);
    }
}
