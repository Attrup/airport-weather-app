using System.Text.Json.Serialization;
using WeatherApp.Api.Caching;
using WeatherApp.Api.Clients;
using WeatherApp.Api.Clients.Handlers;
using WeatherApp.Api.Middleware;
using WeatherApp.Api.Models.Domain;
using WeatherApp.Api.Models.Responses;
using WeatherApp.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(options =>
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddOpenApi();
builder.Services.AddExceptionHandler<WeatherExceptionHandler>();
builder.Services.AddProblemDetails();

// The cache is shared by all requests, so it is a singleton. The service stays scoped and gets that same
// instance. The cache is created here, at start-up, so that invalid settings stop the application right away.
var weatherCache = builder.Configuration.GetSection("WeatherCache");
builder.Services.AddSingleton(new TtlLfuCache<Icao, AirportWeatherResponse>(
    new TtlLfuCacheOptions(
        TimeSpan.FromMinutes(weatherCache.GetValue<double>("TtlMinutes")),
        weatherCache.GetValue<int>("MaxEntries")),
    TimeProvider.System));

builder.Services.AddScoped<IWeatherService, WeatherService>();
var weatherApi = builder.Configuration.GetSection("WeatherApi");
var simulatedDelay = TimeSpan.FromSeconds(weatherApi.GetValue<double>("SimulatedDelaySeconds"));

var weatherClient = builder.Services.AddHttpClient<IWeatherApiClient, WeatherApiClient>(client =>
{
    client.BaseAddress = new Uri(weatherApi["BaseUrl"]!);
    client.Timeout = TimeSpan.FromSeconds(weatherApi.GetValue<int>("TimeoutSeconds"));
    client.DefaultRequestHeaders.Add("x-foreflight-odense", "true");
});

// Simulates a slow weather API when a delay is configured, which only the development settings do.
if (simulatedDelay > TimeSpan.Zero)
{
    weatherClient.AddHttpMessageHandler(() => new SimulatedLatencyHandler(simulatedDelay));
}

var app = builder.Build();

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.MapControllers();

app.Run();
