namespace WeatherApp.Api.Clients.Handlers;

/// <summary>
/// Delays every request to the weather API to simulate a slow response. Meant for development only;
/// it is only added to the pipeline when a delay is configured.
/// </summary>
internal sealed class SimulatedLatencyHandler(TimeSpan delay) : DelegatingHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken cancellationToken)
    {
        await Task.Delay(delay, cancellationToken);
        return await base.SendAsync(request, cancellationToken);
    }
}
