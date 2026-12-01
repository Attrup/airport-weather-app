using WeatherApp.Api.Models.Domain.Forecasts;
using WeatherApp.Api.Models.Domain.Observations;

namespace WeatherApp.Api.Models.Domain;

/// <summary>
/// What the weather API knows about an airport: the current observation and the forecast.
/// Either can be missing.
/// </summary>
public sealed record AirportReport(Metar? Metar, Taf? Taf);
