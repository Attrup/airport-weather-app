using System.Text.RegularExpressions;
using WeatherApp.Api.Clients.Dtos;
using WeatherApp.Api.Models.Domain.Conditions;
using WeatherApp.Api.Models.Domain.Forecasts;

namespace WeatherApp.Api.Clients.Mapping;

internal static partial class TafMapper
{
    public static Taf ToTaf(ForecastDto forecast)
    {
        // Order by start time; the original order breaks ties so that groups starting together keep their order.
        var groups = (forecast.Conditions ?? [])
            .Select((condition, index) => (Group: ToGroup(condition), Index: index))
            .OrderBy(entry => entry.Group.ValidFrom is null)
            .ThenBy(entry => entry.Group.ValidFrom)
            .ThenBy(entry => entry.Index)
            .Select(entry => entry.Group)
            .ToList();

        return new Taf(
            forecast.Ident,
            TimestampParser.Parse(forecast.DateIssued),
            TimestampParser.Parse(forecast.Period?.DateStart),
            TimestampParser.Parse(forecast.Period?.DateEnd),
            forecast.Text,
            groups.Where(group => group.Kind is TafGroupKind.Base or TafGroupKind.From or TafGroupKind.Becoming).ToList(),
            groups.Where(group => group.Kind is TafGroupKind.Temporary or TafGroupKind.Probable).ToList());
    }

    private static TafGroup ToGroup(ForecastConditionDto condition)
    {
        var (kind, probability) = ParseKind(condition.Text);

        return new TafGroup(
            kind,
            probability,
            TimestampParser.Parse(condition.Period?.DateStart),
            TimestampParser.Parse(condition.Period?.DateEnd),
            MapFlightRules(condition.FlightRules),
            condition.Wind?.SpeedKts,
            condition.Wind?.Direction,
            condition.Wind?.GustSpeedKts,
            condition.Visibility?.DistanceMeter,
            condition.Visibility?.DistanceSm,
            CloudLayerMapper.ToCloudLayers(condition.CloudLayersV2),
            condition.Weather,
            condition.Text);
    }

    // The API's own change indicator is null for both base and FM groups and does not tell PROB from
    // PROB TEMPO, so the kind is taken from how the group starts.
    private static (TafGroupKind Kind, int? ProbabilityPercent) ParseKind(string? text)
    {
        var probability = ProbabilityPrefix().Match(text ?? string.Empty);
        if (probability.Success)
        {
            return (TafGroupKind.Probable, int.Parse(probability.Groups[1].Value));
        }

        return text switch
        {
            not null when text.StartsWith("TEMPO", StringComparison.Ordinal) => (TafGroupKind.Temporary, null),
            not null when text.StartsWith("BECMG", StringComparison.Ordinal) => (TafGroupKind.Becoming, null),
            not null when FromPrefix().IsMatch(text) => (TafGroupKind.From, null),
            _ => (TafGroupKind.Base, null)
        };
    }

    private static FlightRules? MapFlightRules(string? flightRules) => flightRules?.ToLowerInvariant() switch
    {
        null => null,
        "vfr" => FlightRules.Vfr,
        "mvfr" => FlightRules.Mvfr,
        "ifr" => FlightRules.Ifr,
        "lifr" => FlightRules.Lifr,
        _ => FlightRules.Unknown
    };

    [GeneratedRegex(@"^PROB(\d{2})\b")]
    private static partial Regex ProbabilityPrefix();

    [GeneratedRegex(@"^FM\d{6}\b")]
    private static partial Regex FromPrefix();
}
