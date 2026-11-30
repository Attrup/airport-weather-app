namespace WeatherApp.Api.Exceptions;

public class WeatherServiceUnavailableException(string message, Exception? innerException = null)
    : WeatherAppException(message, innerException);
