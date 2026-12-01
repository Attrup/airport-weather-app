import { TestBed } from '@angular/core/testing';
import { AirportWeather } from '../../../../core/models/airport-weather.model';
import { WeatherDisplay } from './weather-display';

describe('WeatherDisplay', () => {
  async function render(weather: AirportWeather): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(WeatherDisplay);
    fixture.componentRef.setInput('weather', weather);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const empty: AirportWeather = {
    icao: 'EKCH',
    temperature: null,
    pressure: null,
    visibility: null,
    wind: null,
    cloudLayers: null,
  };

  it('shows every group of the weather', async () => {
    const element = await render({
      icao: 'EKCH',
      temperature: { celsius: 4 },
      pressure: { hectopascals: 1028, inchesOfMercury: 30.36, reportedInHectopascals: true },
      visibility: { meters: 6000, statuteMiles: 3.73 },
      wind: { speedKnots: 9, directionDegrees: 190 },
      cloudLayers: null,
    });
    const text = element.textContent ?? '';

    for (const expected of [
      'EKCH',
      '4 °C',
      '1,028 hPa',
      '30.36 inHg',
      '6,000 m',
      '3.7 SM',
      '9 kt',
      '190°',
    ]) {
      expect(text).toContain(expected);
    }
  });

  it('shows N/A for every missing value', async () => {
    const element = await render({
      ...empty,
      temperature: { celsius: null },
      pressure: { hectopascals: null, inchesOfMercury: null, reportedInHectopascals: null },
      visibility: { meters: null, statuteMiles: null },
      wind: { speedKnots: null, directionDegrees: null },
    });

    // 1 temperature, 2 pressure, 2 visibility and 2 wind values
    expect((element.textContent ?? '').match(/N\/A/g)).toHaveLength(7);
  });
});
