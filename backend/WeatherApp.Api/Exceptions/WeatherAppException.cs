namespace WeatherApp.Api.Exceptions;

public abstract class WeatherAppException(string message, Exception? innerException = null)
    : Exception(message, innerException);
