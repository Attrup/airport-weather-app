using System.Text.Json.Serialization;
using WeatherApp.Api.Clients;
using WeatherApp.Api.Middleware;
using WeatherApp.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(options =>
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddOpenApi();
builder.Services.AddExceptionHandler<WeatherExceptionHandler>();
builder.Services.AddProblemDetails();

builder.Services.AddScoped<IWeatherService, WeatherService>();
builder.Services.AddHttpClient<IWeatherApiClient, WeatherApiClient>(client =>
{
    var settings = builder.Configuration.GetSection("WeatherApi");
    client.BaseAddress = new Uri(settings["BaseUrl"]!);
    client.Timeout = TimeSpan.FromSeconds(settings.GetValue<int>("TimeoutSeconds"));
    client.DefaultRequestHeaders.Add("x-foreflight-odense", "true");
});

var app = builder.Build();

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.MapControllers();

app.Run();
