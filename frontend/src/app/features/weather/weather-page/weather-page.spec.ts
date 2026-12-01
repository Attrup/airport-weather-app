import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Subject, of, throwError } from 'rxjs';
import { AirportWeather, Taf } from '../../../core/models/airport-weather.model';
import { WeatherError } from '../../../core/models/weather-error.model';
import { WeatherService } from '../../../core/services/weather.service';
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

  const getAirportWeather = vi.fn();
  let fixture: ComponentFixture<WeatherPage>;

  beforeEach(async () => {
    getAirportWeather.mockReset();
    TestBed.configureTestingModule({
      providers: [{ provide: WeatherService, useValue: { getAirportWeather } }],
    });
    fixture = TestBed.createComponent(WeatherPage);
    await fixture.whenStable();
  });

  async function search(icao: string): Promise<string> {
    const searchBox = fixture.debugElement.query(By.directive(AirportSearch));
    (searchBox.componentInstance as AirportSearch).search.emit(icao);
    await fixture.whenStable();
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  }

  it('prompts for an ICAO code before any search', () => {
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Look up airport weather');
  });

  it('shows the weather returned for the searched airport', async () => {
    const weather: AirportWeather = {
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
    getAirportWeather.mockReturnValue(of(weather));

    const text = await search('EKCH');

    expect(getAirportWeather).toHaveBeenCalledWith('EKCH');
    expect(text).toContain('EKCH');
    expect(text).toContain('4 °C');
  });

  it('says so when there is no current observation', async () => {
    getAirportWeather.mockReturnValue(of({ ...noData, taf: emptyTaf }));

    expect(await search('EKKL')).toContain('No current observation available.');
  });

  it('shows progress and prevents another search while loading', () => {
    getAirportWeather.mockReturnValue(new Subject<AirportWeather>());

    // The pending request keeps the fixture unstable, so flush change detection manually.
    const searchBox = fixture.debugElement.query(By.directive(AirportSearch));
    (searchBox.componentInstance as AirportSearch).search.emit('EKCH');
    fixture.detectChanges();
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('mat-progress-bar')).not.toBeNull();
    expect(element.querySelector<HTMLButtonElement>('button')!.disabled).toBe(true);
  });

  it('searches again when the same code is searched twice', async () => {
    getAirportWeather.mockReturnValue(of(noData));

    await search('EKCH');
    await search('EKCH');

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
