using WeatherApp.Api.Models.Domain.Conditions;
using WeatherApp.Api.Models.Responses.Conditions;

namespace WeatherApp.Api.Models.Responses.Observations;

public sealed record MetarResponse(
    DateTimeOffset? ObservedAt,
    string? RawMetar,
    Temperature? Temperature,
    Pressure? Pressure,
    Visibility? Visibility,
    Wind? Wind,
    WindComponents? WindComponents,
    IReadOnlyList<CloudLayer>? CloudLayers,
    FlightCategory? FlightCategory);
