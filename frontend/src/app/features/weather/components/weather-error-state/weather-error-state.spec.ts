import { TestBed } from '@angular/core/testing';
import { WeatherErrorType } from '../../../../core/models/weather-error.model';
import { WeatherErrorState } from './weather-error-state';

describe('WeatherErrorState', () => {
  async function render(type: WeatherErrorType, icao: string): Promise<string> {
    const fixture = TestBed.createComponent(WeatherErrorState);
    fixture.componentRef.setInput('type', type);
    fixture.componentRef.setInput('icao', icao);
    await fixture.whenStable();
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  }

  it.each([
    ['invalid-icao', 'Invalid ICAO code'],
    ['airport-not-found', 'Airport not found'],
    ['no-weather-available', 'No weather report available'],
    ['service-unavailable', 'Weather service unavailable'],
    ['unexpected', 'Unable to retrieve weather'],
  ] as const)('explains a %s error', async (type, title) => {
    expect(await render(type, 'xxxx')).toContain(title);
  });

  it('names the airport in upper case when it is relevant', async () => {
    expect(await render('airport-not-found', ' xxxx ')).toContain('"XXXX"');
  });
});
