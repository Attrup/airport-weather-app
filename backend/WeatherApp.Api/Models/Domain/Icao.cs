using WeatherApp.Api.Exceptions;

namespace WeatherApp.Api.Models.Domain;

public sealed record Icao
{
    private const int RequiredLength = 4;

    public string Value { get; }

    public Icao(string? value)
    {
        if (value is null)
        {
            throw new InvalidIcaoException("ICAO code must not be empty.");
        }

        var normalised = value.Trim();

        if (normalised.Length != RequiredLength)
        {
            throw new InvalidIcaoException($"ICAO code must be exactly {RequiredLength} characters.");
        }

        if (!normalised.All(char.IsAsciiLetter))
        {
            throw new InvalidIcaoException("ICAO code may only contain the letters A-Z.");
        }

        Value = normalised.ToUpperInvariant();
    }

    public override string ToString() => Value;
}
