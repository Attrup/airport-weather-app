using WeatherApp.Api.Exceptions;
using WeatherApp.Api.Models.Domain;

namespace WeatherApp.Tests.Models.Domain;

public class IcaoTests
{
    [Theory]
    [InlineData("EKCH")]
    [InlineData("ekch")]
    [InlineData("  ekCh ")]
    public void Constructor_ValidCode_TrimsAndUppercases(string input)
    {
        var icao = new Icao(input);

        Assert.Equal("EKCH", icao.Value);
    }

    [Theory]
    [InlineData("EKC")]
    [InlineData("EKCHH")]
    public void Constructor_WrongLength_Throws(string input)
    {
        Assert.Throws<InvalidIcaoException>(() => new Icao(input));
    }

    [Theory]
    [InlineData("EK1H")]
    [InlineData("ÆKCH")]
    public void Constructor_NonLetters_Throws(string input)
    {
        Assert.Throws<InvalidIcaoException>(() => new Icao(input));
    }

    [Fact]
    public void Constructor_Null_Throws()
    {
        Assert.Throws<InvalidIcaoException>(() => new Icao(null));
    }
}
