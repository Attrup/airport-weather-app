import { TestBed } from '@angular/core/testing';
import { Metar } from '../../../../core/models/airport-weather.model';
import { MetarDisplay } from './metar-display';

describe('MetarDisplay', () => {
  async function render(metar: Metar): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(MetarDisplay);
    fixture.componentRef.setInput('icao', 'EKCH');
    fixture.componentRef.setInput('runwayHeadingDegrees', 220);
    fixture.componentRef.setInput('metar', metar);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const empty: Metar = {
    observedAt: null,
    rawMetar: null,
    temperature: null,
    pressure: null,
    visibility: null,
    wind: null,
    windComponents: null,
    cloudLayers: null,
    flightCategory: null,
  };

  it('shows every group of the weather', async () => {
    const element = await render({
      observedAt: '2026-11-30T17:51:00+00:00',
      rawMetar: 'METAR EKCH 301751Z 19009KT 6000 BKN004 04/04 Q1028',
      temperature: { celsius: 4 },
      pressure: { hectopascals: 1028, inchesOfMercury: 30.36, reportedInHectopascals: true },
      visibility: { meters: 6000, statuteMiles: 3.73 },
      wind: { speedKnots: 9, directionDegrees: 190, gustKnots: 15 },
      windComponents: { headwindKnots: 8.6, crosswindKnots: -5.2 },
      cloudLayers: [{ coverage: 'Broken', altitudeFeet: 400, isCeiling: true }],
      flightCategory: 'NoGo',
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
      '15 kt',
      '9 kt Headwind',
      '5 kt from Left',
      'Broken',
      '400 ft',
      'Ceiling',
      'No-Go',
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
      wind: { speedKnots: null, directionDegrees: null, gustKnots: null },
    });

    // observation time, 1 temperature, 2 pressure, 2 visibility, 3 wind values, the missing cloud layers and the missing raw METAR and 2 wind components
    expect((element.textContent ?? '').match(/N\/A/g)).toHaveLength(13);
  });
});
