using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using WeatherApp.Api.Exceptions;

namespace WeatherApp.Api.Middleware;

public class WeatherExceptionHandler(ILogger<WeatherExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        // No weather to return is not an error for the caller: the request was valid.
        if (exception is WeatherNotAvailableException)
        {
            httpContext.Response.StatusCode = StatusCodes.Status204NoContent;
            return true;
        }

        var problem = exception switch
        {
            InvalidIcaoException => CreateProblem(
                StatusCodes.Status400BadRequest, "Invalid ICAO code", "invalid-icao", exception),
            AirportNotFoundException => CreateProblem(
                StatusCodes.Status404NotFound, "Airport not found", "airport-not-found", exception),
            WeatherServiceUnavailableException => CreateProblem(
                StatusCodes.Status503ServiceUnavailable, "Weather service unavailable",
                "weather-service-unavailable", exception),
            _ => null
        };

        if (problem is null)
        {
            return false;
        }

        if (exception is WeatherServiceUnavailableException)
        {
            logger.LogWarning(exception, "Weather service unavailable.");
        }

        httpContext.Response.StatusCode = problem.Status!.Value;
        await httpContext.Response.WriteAsJsonAsync(
            problem, options: null, contentType: "application/problem+json", cancellationToken);
        return true;
    }

    private static ProblemDetails CreateProblem(int status, string title, string code, Exception exception)
    {
        var problem = new ProblemDetails { Status = status, Title = title, Detail = exception.Message };
        problem.Extensions["code"] = code;
        return problem;
    }
}
