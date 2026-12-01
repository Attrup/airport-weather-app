using System.Globalization;

namespace WeatherApp.Api.Clients.Mapping;

internal static class TimestampParser
{
    /// <summary>Parses a timestamp from the weather API, or returns null when it is missing or unreadable.</summary>
    public static DateTimeOffset? Parse(string? timestamp) =>
        DateTimeOffset.TryParse(timestamp, CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal, out var parsed)
            ? parsed
            : null;
}
