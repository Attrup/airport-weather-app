using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Domain.Forecasts;
using WeatherApp.Api.Models.Domain.Observations;
using WeatherApp.Api.Models.Responses.Forecasts;
using WeatherApp.Api.Models.Responses.Observations;

namespace WeatherApp.Api.Models.Responses;

/// <summary>The current observation and the forecast for an airport. Either can be missing.</summary>
public sealed record AirportWeatherResponse(string Icao, MetarResponse? Metar, TafResponse? Taf);
