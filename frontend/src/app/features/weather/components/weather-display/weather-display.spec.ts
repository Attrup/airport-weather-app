import { TestBed } from '@angular/core/testing';
import { AirportWeather, CloudLayer } from '../../../../core/models/airport-weather.model';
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
    observedAt: null,
    rawMetar: null,
    temperature: null,
    pressure: null,
    visibility: null,
    wind: null,
    windComponents: null,
    cloudLayers: null,
  };

  it('shows every group of the weather', async () => {
    const element = await render({
      icao: 'EKCH',
      observedAt: '2026-11-30T17:51:00+00:00',
      rawMetar: 'METAR EKCH 301751Z 19009KT 6000 BKN004 04/04 Q1028',
      temperature: { celsius: 4 },
      pressure: { hectopascals: 1028, inchesOfMercury: 30.36, reportedInHectopascals: true },
      visibility: { meters: 6000, statuteMiles: 3.73 },
      wind: { speedKnots: 9, directionDegrees: 190 },
      windComponents: { runwayHeadingDegrees: 220, headwindKnots: 8.6, crosswindKnots: -5.2 },
      cloudLayers: [{ coverage: 'Broken', altitudeFeet: 400, isCeiling: true }],
    });
    const text = element.textContent ?? '';

    for (const expected of [
      'Current Weather at EKCH',
      'Observed 30 Nov 2026, 17:51 UTC',
      'METAR EKCH 301751Z 19009KT 6000 BKN004 04/04 Q1028',
      '4 °C',
      '1,028 hPa',
      '30.36 inHg',
      '6,000 m',
      '3.7 SM',
      '9 kt',
      '190°',
      'Runway heading 220°',
      '9 kt Headwind',
      '5 kt from Left',
      'Broken',
      '400 ft',
      'Ceiling',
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

    // observation time, 1 temperature, 2 pressure, 2 visibility, 2 wind values, the missing cloud layers and the missing raw METAR and 2 wind components
    expect((element.textContent ?? '').match(/N\/A/g)).toHaveLength(12);
  });

  it('lists every cloud layer, however many there are', async () => {
    const layers: CloudLayer[] = Array.from({ length: 30 }, (_, i) => ({
      coverage: 'Scattered',
      altitudeFeet: 1000 + i * 100,
      isCeiling: false,
    }));

    const element = await render({ ...empty, cloudLayers: layers });

    expect(element.querySelectorAll('mat-list-item')).toHaveLength(30);
  });
});
