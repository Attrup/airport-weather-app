using WeatherApp.Api.Models.Domain.Conditions;
using WeatherApp.Api.Models.Responses.Conditions;

namespace WeatherApp.Api.Clients.Dtos;

internal sealed record WeatherReportDto(ReportDto? Report);

internal sealed record ReportDto(ConditionsDto? Conditions, ForecastDto? Forecast);

internal sealed record ConditionsDto(
    string? Text,
    string? DateIssued,
    double? TempC,
    double? PressureHpa,
    double? PressureHg,
    bool? ReportedAsHpa,
    VisibilityDto? Visibility,
    WindDto? Wind,
    IReadOnlyList<CloudLayerDto>? CloudLayersV2);

internal sealed record ForecastDto(
    string? Text,
    string? Ident,
    string? DateIssued,
    PeriodDto? Period,
    IReadOnlyList<ForecastConditionDto>? Conditions);

internal sealed record ForecastConditionDto(
    string? Text,
    PeriodDto? Period,
    string? FlightRules,
    VisibilityDto? Visibility,
    WindDto? Wind,
    IReadOnlyList<CloudLayerDto>? CloudLayersV2,
    IReadOnlyList<string>? Weather);

internal sealed record PeriodDto(string? DateStart, string? DateEnd);

internal sealed record VisibilityDto(double? DistanceMeter, double? DistanceSm);

internal sealed record WindDto(double? SpeedKts, int? Direction, double? GustSpeedKts);

internal sealed record CloudLayerDto(string? Coverage, double? AltitudeFt, bool? Ceiling);
