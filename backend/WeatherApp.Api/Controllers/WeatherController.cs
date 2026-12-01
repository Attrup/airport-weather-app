using Microsoft.AspNetCore.Mvc;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Responses;
using WeatherApp.Api.Services;

namespace WeatherApp.Api.Controllers;

[ApiController]
[Route("api/weather")]
public class WeatherController(IWeatherService weatherService) : ControllerBase
{
    [HttpGet("airport/{icao}")]
    [ProducesResponseType<AirportWeatherResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status503ServiceUnavailable)]
    public async Task<ActionResult<AirportWeatherResponse>> Airport(string? icao, CancellationToken cancellationToken)
    {
        var response = await weatherService.GetAirportWeatherAsync(new Icao(icao), cancellationToken);
        return Ok(response);
    }
}
