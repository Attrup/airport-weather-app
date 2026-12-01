using WeatherApp.Api.Clients.Dtos;
using WeatherApp.Api.Models.Domain.Observations;

namespace WeatherApp.Api.Clients.Mapping;

internal static class MetarMapper
{
    public static Metar ToMetar(ConditionsDto conditions) => new(
        TimestampParser.Parse(conditions.DateIssued),
        conditions.Text,
        conditions.TempC,
        conditions.PressureHpa,
        conditions.PressureHg,
        conditions.ReportedAsHpa,
        conditions.Visibility?.DistanceMeter,
        conditions.Visibility?.DistanceSm,
        conditions.Wind?.SpeedKts,
        conditions.Wind?.Direction,
        conditions.Wind?.GustSpeedKts,
        CloudLayerMapper.ToCloudLayers(conditions.CloudLayersV2));
}
