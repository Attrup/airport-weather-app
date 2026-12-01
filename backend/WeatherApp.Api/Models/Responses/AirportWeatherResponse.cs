using WeatherApp.Api.Models.Responses.Forecasts;
using WeatherApp.Api.Models.Responses.Observations;

namespace WeatherApp.Api.Models.Responses;

/// <summary>
/// The current observation and the forecast for an airport. Either can be missing.
/// </summary>
/// <param name="Icao">The ICAO code of the airport.</param>
/// <param name="RunwayHeadingDegrees">
/// The runway heading that the wind components are relative to, so that a consumer can work out the wind
/// components of the forecast as well. The same for every airport for now, as the weather API has no runway data.
/// </param>
public sealed record AirportWeatherResponse(
    string Icao,
    int RunwayHeadingDegrees,
    MetarResponse? Metar,
    TafResponse? Taf);
