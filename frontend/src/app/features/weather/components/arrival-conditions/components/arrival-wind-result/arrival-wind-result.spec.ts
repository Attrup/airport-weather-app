import { TestBed } from '@angular/core/testing';
import { TafGroup, TafGroupKind } from '../../../../../../core/models/airport-weather.model';
import { ArrivalWind, ArrivalWindLine } from '../../../../../../core/wind/arrival-wind';
import { ArrivalWindResult } from './arrival-wind-result';

describe('ArrivalWindResult', () => {
  const line = (kind: TafGroupKind, validFrom: string, validTo: string): ArrivalWindLine => {
    const group: TafGroup = {
      kind,
      probabilityPercent: null,
      validFrom,
      validTo,
      flightRules: null,
      wind: null,
      visibility: null,
      cloudLayers: null,
      weather: null,
      rawText: null,
    };
    return {
      group,
      wind: { speedKnots: 15, directionDegrees: 200, gustKnots: null },
      components: { headwindKnots: 14.1, crosswindKnots: -5.1 },
      warnings: [],
    };
  };

  const prevailing = line('Base', '2026-12-01T18:00:00+00:00', '2026-12-02T09:00:00+00:00');

  async function render(arrival: Partial<ArrivalWind>): Promise<string> {
    const fixture = TestBed.createComponent(ArrivalWindResult);
    fixture.componentRef.setInput('arrival', {
      arrivalTime: new Date('2026-12-02T02:00:00Z'),
      prevailing,
      variations: [],
      ...arrival,
    });
    fixture.componentRef.setInput('runwayHeadingDegrees', 220);
    await fixture.whenStable();
    return fixture.nativeElement.textContent;
  }

  it('summarises the arrival and shows the prevailing wind', async () => {
    const text = await render({});

    expect(text).toContain('Arrival 2 Dec, 02:00 UTC');
    expect(text).toContain('Runway heading 220°');
    expect(text).toContain('Initial conditions');
    expect(text).toContain('14 kt Headwind');
  });

  it('says so when the forecast gives no wind for the time', async () => {
    expect(await render({ prevailing: null })).toContain(
      'The forecast gives no wind for that time.',
    );
  });
});
