import { TestBed } from '@angular/core/testing';
import { MatTooltip } from '@angular/material/tooltip';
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
  const noData: AirportWeather = {
    icao: 'EKKL',
    runwayHeadingDegrees: 220,
    metar: null,
    taf: null,
  };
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
    runwayHeadingDegrees: 220,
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

  const withBoth: AirportWeather = { ...withMetar, taf: emptyTaf };
  const onlyForecast: AirportWeather = { ...noData, taf: emptyTaf };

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

  describe('views', () => {
    const tabs = () => Array.from(page().querySelectorAll<HTMLElement>('a[mat-tab-link]'));
    const tab = (label: string) => tabs().find((link) => link.textContent?.trim() === label)!;
    const isDisabled = (label: string) => tab(label).getAttribute('aria-disabled') === 'true';
    const isActive = (label: string) => tab(label).classList.contains('mdc-tab--active');
    const tooltipOf = (label: string) =>
      harness
        .routeDebugElement!.queryAll(By.directive(MatTooltip))
        .find((element) => element.nativeElement.textContent.trim() === label)!
        .injector.get(MatTooltip);

    it('shows no tabs until there is weather to show', async () => {
      expect(tabs()).toHaveLength(0);

      getAirportWeather.mockReturnValue(throwError(() => new WeatherError('airport-not-found')));
      await open('/XXXX');

      expect(tabs()).toHaveLength(0);
    });

    it('shows the weather report with both sections by default', async () => {
      getAirportWeather.mockReturnValue(of(withBoth));

      const text = await open('/EKCH');

      expect(tabs().map((link) => link.textContent?.trim())).toEqual([
        'Weather Report',
        'METAR',
        'TAF',
      ]);
      expect(isActive('Weather Report')).toBe(true);
      expect(text).toContain('Current Weather at EKCH');
      expect(text).toContain('Forecast for EKCH');
    });

    it('shows only the current weather on the METAR view and only the forecast on the TAF view', async () => {
      getAirportWeather.mockReturnValue(of(withBoth));

      const metarText = await open('/EKCH/metar');
      expect(isActive('METAR')).toBe(true);
      expect(metarText).toContain('Current Weather at EKCH');
      expect(metarText).not.toContain('Forecast for EKCH');

      const tafText = await open('/EKCH/taf');
      expect(isActive('TAF')).toBe(true);
      expect(tafText).toContain('Forecast for EKCH');
      expect(tafText).not.toContain('Current Weather at EKCH');
    });

    it('treats an unknown view as the weather report', async () => {
      getAirportWeather.mockReturnValue(of(withBoth));

      const text = await open('/EKCH/nonsense');

      expect(isActive('Weather Report')).toBe(true);
      expect(text).toContain('Forecast for EKCH');
    });

    it('does not fetch the weather again when the view changes', async () => {
      getAirportWeather.mockReturnValue(of(withBoth));
      await open('/EKCH');

      tab('TAF').click();
      await harness.fixture.whenStable();
      expect(TestBed.inject(Router).url).toBe('/EKCH/taf');
      tab('METAR').click();
      await harness.fixture.whenStable();
      expect(TestBed.inject(Router).url).toBe('/EKCH/metar');

      expect(getAirportWeather).toHaveBeenCalledTimes(1);
    });

    it('stays on the view when another airport is searched', async () => {
      getAirportWeather.mockReturnValue(of(withBoth));
      await open('/EKCH/taf');

      await search('egll');

      expect(TestBed.inject(Router).url).toBe('/EGLL/taf');
    });

    it('disables the tab of a view without data, with a tooltip that says why', async () => {
      getAirportWeather.mockReturnValue(of(onlyForecast));
      await open('/EKKL');

      expect(isDisabled('METAR')).toBe(true);
      expect(isDisabled('TAF')).toBe(false);
      expect(isDisabled('Weather Report')).toBe(false);
      expect(tooltipOf('METAR').message).toBe('No current observation is available for EKKL.');
      expect(tooltipOf('METAR').disabled).toBe(false);
      expect(tooltipOf('TAF').disabled).toBe(true);
    });

    it('says that the forecast is missing on the TAF view, and keeps that tab enabled', async () => {
      getAirportWeather.mockReturnValue(of(withMetar));

      const text = await open('/EKCH/taf');

      expect(text).toContain('No forecast available.');
      expect(isActive('TAF')).toBe(true);
      expect(isDisabled('TAF')).toBe(false);
      expect(isDisabled('METAR')).toBe(false);
    });

    it('says that the observation is missing on the METAR view, and keeps that tab enabled', async () => {
      getAirportWeather.mockReturnValue(of(onlyForecast));

      const text = await open('/EKKL/metar');

      expect(text).toContain('No current observation available.');
      expect(isActive('METAR')).toBe(true);
      expect(isDisabled('METAR')).toBe(false);
      expect(isDisabled('TAF')).toBe(false);
    });
  });

  describe('arrival conditions', () => {
    const panel = () => page().querySelector<HTMLElement>('app-arrival-conditions');
    const timeField = () => page().querySelector<HTMLInputElement>('app-arrival-conditions input')!;

    it('is offered on the weather report and the TAF views, but not on the METAR view', async () => {
      getAirportWeather.mockReturnValue(of(withBoth));

      await open('/EKCH');
      expect(panel()?.hidden).toBe(false);
      await open('/EKCH/taf');
      expect(panel()?.hidden).toBe(false);
      await open('/EKCH/metar');
      expect(panel()?.hidden).toBe(true);
    });

    it('is not offered when there is no forecast', async () => {
      getAirportWeather.mockReturnValue(of(withMetar));

      await open('/EKCH');

      expect(panel()).toBeNull();
    });

    it('keeps the time that was entered when the view changes', async () => {
      getAirportWeather.mockReturnValue(of(withBoth));
      await open('/EKCH');
      timeField().value = '20:00';
      timeField().dispatchEvent(new Event('input'));

      for (const link of ['METAR', 'TAF']) {
        Array.from(page().querySelectorAll<HTMLElement>('a[mat-tab-link]'))
          .find((tab) => tab.textContent?.trim() === link)!
          .click();
        await harness.fixture.whenStable();
      }

      expect(timeField().value).toBe('20:00');
    });
  });
});
