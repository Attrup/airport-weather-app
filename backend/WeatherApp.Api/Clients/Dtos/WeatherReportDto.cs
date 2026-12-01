namespace WeatherApp.Api.Clients.Dtos;

internal sealed record WeatherReportDto(ReportDto? Report);

internal sealed record ReportDto(ConditionsDto? Conditions);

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

internal sealed record VisibilityDto(double? DistanceMeter, double? DistanceSm);

internal sealed record WindDto(double? SpeedKts, int? Direction);

internal sealed record CloudLayerDto(string? Coverage, double? AltitudeFt, bool? Ceiling);
