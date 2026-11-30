namespace WeatherApp.Api.Exceptions;

public class InvalidIcaoException(string message) : Exception(message);
