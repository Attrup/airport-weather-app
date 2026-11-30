using Microsoft.AspNetCore.Mvc;
using WeatherApp.Api.Models;
using WeatherApp.Api.Services;

namespace WeatherApp.Api.Controllers;

[ApiController]
[Route("api/weather")]
public class WeatherController(IWeatherService weatherService) : ControllerBase
{
    [HttpGet("airport/{icao}")]
    public async Task<ActionResult<AirportWeatherResponse>> Airport(string icao, CancellationToken cancellationToken)
    {
        var response = await weatherService.GetAirportWeatherAsync(icao, cancellationToken);
        return Ok(response);
    }
}
