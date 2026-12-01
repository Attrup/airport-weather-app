namespace WeatherApp.Api.Models.Domain.Forecasts;

public enum TafGroupKind
{
    /// <summary>The conditions the forecast starts with.</summary>
    Base,

    /// <summary>A clean break: from this time on, these conditions replace the earlier ones.</summary>
    From,

    /// <summary>A gradual change to new conditions that then persist.</summary>
    Becoming,

    /// <summary>Temporary fluctuations that then revert to the prevailing conditions.</summary>
    Temporary,

    /// <summary>Conditions with a stated probability.</summary>
    Probable
}
