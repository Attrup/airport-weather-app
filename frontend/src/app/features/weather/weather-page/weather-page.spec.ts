import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Subject, of, throwError } from 'rxjs';
import { AirportWeather, Taf } from '../../../core/models/airport-weather.model';
import { WeatherError } from '../../../core/models/weather-error.model';
import { WeatherService } from '../../../core/services/weather.service';
import { routes } from '../../../app.routes';
import { AirportSearch } from '../components/airport-search/airport-search';
import { WeatherPage } from './weather-page';

describe('WeatherPage', () => {
  const noData: AirportWeather = { icao: 'EKKL', metar: null, taf: null };
  const emptyTaf: Taf = {
    station: 'ekah',
    issuedAt: null,
    validFrom: null,
    validTo: null,
    rawTaf: null,
    periods: [],
    variations: [],
  };
  const withMetar: AirportWeather = {
    icao: 'EKCH',
    metar: {
      observedAt: null,
      rawMetar: null,
      temperature: { celsius: 4 },
      pressure: null,
      visibility: null,
      wind: null,
      windComponents: null,
      cloudLayers: null,
    },
    taf: null,
  };

  const getAirportWeather = vi.fn();
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    getAirportWeather.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        { provide: WeatherService, useValue: { getAirportWeather } },
      ],
    });
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/', WeatherPage);
  });

  const page = () => harness.routeNativeElement as HTMLElement;

  async function search(icao: string): Promise<string> {
    const searchBox = harness.routeDebugElement!.query(By.directive(AirportSearch));
    (searchBox.componentInstance as AirportSearch).search.emit(icao);
    await harness.fixture.whenStable();
    return page().textContent ?? '';
  }

  async function open(url: string): Promise<string> {
    await harness.navigateByUrl(url, WeatherPage);
    await harness.fixture.whenStable();
    return page().textContent ?? '';
  }

  it('prompts for an ICAO code before any search', () => {
    expect(page().textContent).toContain('Look up airport weather');
    expect(getAirportWeather).not.toHaveBeenCalled();
  });

  it('shows the airport of the URL, without a search', async () => {
    getAirportWeather.mockReturnValue(of(withMetar));

    const text = await open('/EKCH');

    expect(getAirportWeather).toHaveBeenCalledWith('EKCH');
    expect(text).toContain('Current Weather at EKCH');
    expect(page().querySelector('input')?.value).toBe('EKCH');
  });

  it('goes back to the prompt when the URL has no airport', async () => {
    getAirportWeather.mockReturnValue(of(withMetar));
    await open('/EKCH');

    const text = await open('/');

    expect(text).toContain('Look up airport weather');
    expect(page().querySelector('input')?.value).toBe('');
  });

  it('puts the searched airport in the URL, in upper case', async () => {
    getAirportWeather.mockReturnValue(of(withMetar));

    await search('ekch');

    expect(TestBed.inject(Router).url).toBe('/EKCH');
    expect(getAirportWeather).toHaveBeenCalledWith('EKCH');
  });

  it('shows the weather returned for the searched airport', async () => {
    getAirportWeather.mockReturnValue(of(withMetar));

    const text = await search('EKCH');

    expect(text).toContain('EKCH');
    expect(text).toContain('4 °C');
  });

  it('shows the forecast below the current weather', async () => {
    getAirportWeather.mockReturnValue(of({ ...withMetar, taf: emptyTaf }));

    const text = await search('EKCH');

    expect(text.indexOf('Current Weather at EKCH')).toBeGreaterThan(-1);
    expect(text.indexOf('Forecast for EKCH')).toBeGreaterThan(
      text.indexOf('Current Weather at EKCH'),
    );
  });

  it('says so when there is no current observation, and still shows the forecast', async () => {
    getAirportWeather.mockReturnValue(of({ ...noData, taf: emptyTaf }));

    const text = await search('EKKL');

    expect(text).toContain('No current observation available.');
    expect(text).toContain('Forecast for EKKL');
  });

  it('says so when there is no forecast', async () => {
    getAirportWeather.mockReturnValue(of(withMetar));

    expect(await search('EKCH')).toContain('No forecast available.');
  });

  it('shows progress and prevents another search while loading', async () => {
    getAirportWeather.mockReturnValue(new Subject<AirportWeather>());

    // The pending request keeps the fixture unstable, so do not wait for it.
    await harness.navigateByUrl('/EKCH', WeatherPage);
    harness.detectChanges();

    expect(page().querySelector('mat-progress-bar')).not.toBeNull();
    expect(page().querySelector<HTMLButtonElement>('button')!.disabled).toBe(true);
  });

  it('fetches the weather again when the same airport is searched again', async () => {
    getAirportWeather.mockReturnValue(of(withMetar));

    await search('EKCH');
    await search('ekch');

    expect(getAirportWeather).toHaveBeenCalledTimes(2);
  });

  it.each([
    [throwError(() => new WeatherError('airport-not-found')), 'Airport not found'],
    [throwError(() => new WeatherError('service-unavailable')), 'Weather service unavailable'],
    [throwError(() => new Error('boom')), 'Unable to retrieve weather'],
    [of(noData), 'No weather report available'],
  ])('explains a failed search', async (result, message) => {
    getAirportWeather.mockReturnValue(result);

    expect(await search('XXXX')).toContain(message);
  });
});
