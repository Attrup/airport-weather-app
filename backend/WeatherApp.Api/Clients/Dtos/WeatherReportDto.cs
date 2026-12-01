namespace WeatherApp.Api.Clients.Dtos;

public sealed record WeatherReportDto(ReportDto? Report);

public sealed record ReportDto(ConditionsDto? Conditions);

public sealed record ConditionsDto(
    string? Text,
    string? DateIssued,
    double? TempC,
    double? PressureHpa,
    double? PressureHg,
    bool? ReportedAsHpa,
    VisibilityDto? Visibility,
    WindDto? Wind,
    IReadOnlyList<CloudLayerDto>? CloudLayersV2);

public sealed record VisibilityDto(double? DistanceMeter, double? DistanceSm);

public sealed record WindDto(double? SpeedKts, int? Direction);

public sealed record CloudLayerDto(string? Coverage, double? AltitudeFt, bool? Ceiling);
