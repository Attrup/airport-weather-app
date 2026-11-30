import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AirportWeather } from '../models/airport-weather.model';
import { WeatherService } from './weather.service';

describe('WeatherService', () => {
  const url = '/api/weather/airport/EKCH';
  let service: WeatherService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WeatherService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('returns the weather for a 200 response', async () => {
    const weather = { icao: 'EKCH', temperature: { celsius: 4 } } as AirportWeather;

    const result = firstValueFrom(service.getAirportWeather('EKCH'));
    http.expectOne(url).flush(weather);

    expect(await result).toEqual(weather);
  });

  it('returns null for a 204 response', async () => {
    const result = firstValueFrom(service.getAirportWeather('EKCH'));
    http.expectOne(url).flush(null, { status: 204, statusText: 'No Content' });

    expect(await result).toBeNull();
  });

  it.each([
    [400, { code: 'invalid-icao' }, 'invalid-icao'],
    [400, { errors: {} }, 'invalid-icao'],
    [404, { code: 'airport-not-found' }, 'airport-not-found'],
    [503, { code: 'weather-service-unavailable' }, 'service-unavailable'],
    [500, null, 'unexpected'],
  ])('maps a %i response with body %o to the %s error', async (status, body, type) => {
    const result = firstValueFrom(service.getAirportWeather('EKCH'));
    http.expectOne(url).flush(body, { status, statusText: 'Error' });

    await expect(result).rejects.toMatchObject({ type });
  });

  it('maps a network failure to an unexpected error', async () => {
    const result = firstValueFrom(service.getAirportWeather('EKCH'));
    http.expectOne(url).error(new ProgressEvent('error'));

    await expect(result).rejects.toMatchObject({ type: 'unexpected' });
  });
});
