using Microsoft.AspNetCore.Mvc;
using WeatherApp.Api.Exceptions;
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
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<AirportWeatherResponse>> Airport(string icao, CancellationToken cancellationToken)
    {
        Icao parsedIcao;
        try
        {
            parsedIcao = new Icao(icao);
        }
        catch (InvalidIcaoException ex)
        {
            return BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Invalid ICAO code",
                Detail = ex.Message
            });
        }

        var response = await weatherService.GetAirportWeatherAsync(parsedIcao, cancellationToken);
        return Ok(response);
    }
}
