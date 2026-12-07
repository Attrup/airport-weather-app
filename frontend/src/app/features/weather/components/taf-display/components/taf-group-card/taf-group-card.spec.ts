import { TestBed } from '@angular/core/testing';
import { TafGroup } from '../../../../../../core/models/airport-weather.model';
import { TafGroupCard } from './taf-group-card';

describe('TafGroupCard', () => {
  const statingNothing: TafGroup = {
    kind: 'Base',
    probabilityPercent: null,
    validFrom: null,
    validTo: null,
    flightRules: null,
    flightCategory: null,
    wind: null,
    visibility: null,
    cloudLayers: null,
    weather: null,
    rawText: null,
  };

  async function render(group: Partial<TafGroup>): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(TafGroupCard);
    fixture.componentRef.setInput('group', { ...statingNothing, ...group });
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it.each([
    ['Base', null, 'Initial conditions'],
    ['From', null, 'New conditions'],
    ['Becoming', null, 'Gradually becoming'],
    ['Temporary', null, 'Temporary'],
    ['Probable', 30, '30% probability'],
  ] as const)('labels a %s group with %s as "%s"', async (kind, probabilityPercent, label) => {
    const element = await render({ kind, probabilityPercent });

    expect(element.querySelector('.label')?.textContent).toBe(label);
  });

  it.each([
    ['2026-12-01T09:00:00+00:00', '2026-12-01T18:00:00+00:00', '1 Dec, 09:00 – 18:00 UTC'],
    ['2026-11-30T18:00:00+00:00', '2026-12-01T09:00:00+00:00', '30 Nov, 18:00 – 1 Dec, 09:00 UTC'],
  ])('shows the time range from %s to %s as "%s"', async (validFrom, validTo, expected) => {
    const element = await render({ validFrom, validTo });

    expect(element.querySelector('.range')?.textContent?.trim()).toBe(expected);
  });

  it('shows the flight rules, and nothing when the group does not state them', async () => {
    expect((await render({ flightRules: 'Ifr' })).querySelector('.flight-rules')?.textContent).toBe(
      'IFR',
    );
    expect((await render({})).querySelector('.flight-rules')).toBeNull();
  });

  it('shows the flight category above the flight rules, and nothing when it is not known', async () => {
    const element = await render({ flightCategory: 'NoGo', flightRules: 'Ifr' });

    expect(element.querySelector('.chips > app-flight-category-chip .chip')?.textContent).toContain(
      'No-Go',
    );
    expect(element.querySelector('.chips')?.lastElementChild?.classList).toContain('flight-rules');
    expect((await render({})).querySelector('.chip')).toBeNull();
  });

  it('shows the values that the group states', async () => {
    const element = await render({
      wind: { speedKnots: 10, directionDegrees: 200, gustKnots: 20 },
      visibility: { meters: 9000, statuteMiles: 5.59 },
      cloudLayers: [{ coverage: 'Broken', altitudeFeet: 700, isCeiling: true }],
      weather: ['mist', 'light rain'],
    });
    const text = element.textContent ?? '';

    for (const expected of [
      '10 kt',
      '200°',
      '20 kt',
      '9,000 m',
      'Broken',
      '700 ft',
      'mist',
      'light rain',
    ]) {
      expect(text).toContain(expected);
    }
    expect(text).not.toContain('Unchanged');
  });

  it('says that the values the group does not state are unchanged, not N/A', async () => {
    const text =
      (
        await render({
          validFrom: '2026-12-01T09:00:00+00:00',
          validTo: '2026-12-01T18:00:00+00:00',
        })
      ).textContent ?? '';

    expect(text.match(/Unchanged/g)).toHaveLength(3);
    expect(text).not.toContain('N/A');
  });
});
