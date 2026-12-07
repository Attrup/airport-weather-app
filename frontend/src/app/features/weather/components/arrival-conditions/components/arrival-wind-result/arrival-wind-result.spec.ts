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
      flightCategory: null,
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
  const temporary = line('Temporary', '2026-12-02T01:00:00+00:00', '2026-12-02T03:00:00+00:00');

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
    expect(text).not.toContain('Temporary and probable conditions');
  });

  it('says so when the forecast gives no wind for the time', async () => {
    expect(await render({ prevailing: null })).toContain(
      'The forecast gives no wind for that time.',
    );
  });

  it('lists the temporary and probable conditions below the prevailing wind', async () => {
    const text = await render({ variations: [temporary] });

    expect(text.indexOf('Initial conditions')).toBeLessThan(
      text.indexOf('Temporary and probable conditions'),
    );
    expect(text).toContain('2 Dec, 01:00 – 03:00 UTC');
  });
});
