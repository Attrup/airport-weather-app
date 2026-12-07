import { TestBed } from '@angular/core/testing';
import { TafGroup } from '../../../../../../../../core/models/airport-weather.model';
import { ArrivalWindLine as Line } from '../../../../../../../../core/wind/arrival-wind';
import { ArrivalWindLine } from './arrival-wind-line';

describe('ArrivalWindLine', () => {
  const group: TafGroup = {
    kind: 'Temporary',
    probabilityPercent: null,
    validFrom: '2026-12-02T01:00:00+00:00',
    validTo: '2026-12-02T03:00:00+00:00',
    flightRules: null,
    flightCategory: null,
    wind: null,
    visibility: null,
    cloudLayers: null,
    weather: null,
    rawText: null,
  };

  async function render(line: Partial<Line>): Promise<string> {
    const fixture = TestBed.createComponent(ArrivalWindLine);
    fixture.componentRef.setInput('line', {
      group,
      wind: { speedKnots: 15, directionDegrees: 200, gustKnots: 25 },
      components: { headwindKnots: 14.1, crosswindKnots: -5.1 },
      warnings: [],
      ...line,
    });
    await fixture.whenStable();
    return fixture.nativeElement.textContent;
  }

  it('shows which forecast group it is, its wind and the components', async () => {
    const text = await render({});

    expect(text).toContain('Temporary');
    expect(text).toContain('2 Dec, 01:00 – 03:00 UTC');
    expect(text).toContain('Forecast wind 200° at 15 kt, gusting 25 kt');
    expect(text).toContain('14 kt Headwind · 5 kt from Left');
  });

  it('shows each warning', async () => {
    const text = await render({
      warnings: [
        { kind: 'tailwind', knots: 8 },
        { kind: 'crosswind', knots: 21 },
      ],
    });

    expect(text).toContain('Tailwind of 8 kt');
    expect(text).toContain('Crosswind of 21 kt, above 15 kt');
  });

  it('shows no warning when there is none', async () => {
    expect(await render({})).not.toContain('warning');
  });

  it('says that the components cannot be worked out for a variable wind', async () => {
    const text = await render({
      wind: { speedKnots: 5, directionDegrees: null, gustKnots: null },
      components: null,
    });

    expect(text).toContain('Forecast wind variable at 5 kt');
    expect(text).toContain('cannot be worked out for a variable wind');
  });
});
