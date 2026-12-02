namespace WeatherApp.Api.Models.Domain.Conditions;

/// <summary>
/// Whether the cloud layers and the visibility allow a flight. The members are ordered from the
/// best to the worst, so the worse of two categories is the greater one.
/// </summary>
public enum FlightCategory
{
    Go,
    Maybe,
    NoGo
}
