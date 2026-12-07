import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Taf, TafGroup, TafGroupKind, Wind } from '../../../../core/models/airport-weather.model';
import { ArrivalConditions } from './arrival-conditions';

function group(
  kind: TafGroupKind,
  validFrom: string,
  validTo: string,
  wind: Partial<Wind>,
): TafGroup {
  return {
    kind,
    probabilityPercent: null,
    validFrom,
    validTo,
    flightRules: null,
    flightCategory: null,
    wind: { speedKnots: null, directionDegrees: null, gustKnots: null, ...wind },
    visibility: null,
    cloudLayers: null,
    weather: null,
    rawText: null,
  };
}

describe('ArrivalConditions', () => {
  // Runway heading 220°: the base wind from 200° is a headwind, the later wind from 040° is a tailwind, and the
  // temporary wind from 330° has a strong crosswind and a tailwind.
  const taf: Taf = {
    station: 'ekch',
    issuedAt: '2026-12-01T17:27:00+00:00',
    validFrom: '2026-12-01T18:00:00+00:00',
    validTo: '2026-12-02T18:00:00+00:00',
    rawTaf: null,
    periods: [
      group('Base', '2026-12-01T18:00:00+00:00', '2026-12-02T09:00:00+00:00', {
        speedKnots: 15,
        directionDegrees: 200,
        gustKnots: 25,
      }),
      group('Becoming', '2026-12-02T09:00:00+00:00', '2026-12-02T18:00:00+00:00', {
        speedKnots: 10,
        directionDegrees: 40,
      }),
    ],
    variations: [
      group('Temporary', '2026-12-02T01:00:00+00:00', '2026-12-02T03:00:00+00:00', {
        speedKnots: 22,
        directionDegrees: 330,
      }),
    ],
  };

  let fixture: ComponentFixture<ArrivalConditions>;

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-01T17:40:00Z'));

    fixture = TestBed.createComponent(ArrivalConditions);
    fixture.componentRef.setInput('taf', taf);
    fixture.componentRef.setInput('runwayHeadingDegrees', 220);
    await fixture.whenStable();
  });
  afterEach(() => vi.useRealTimers());

  async function enter(time: string): Promise<void> {
    const input = element().querySelector('input')!;
    input.value = time;
    input.dispatchEvent(new Event('input'));
    element().querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
  }

  const element = () => fixture.nativeElement as HTMLElement;
  const text = () => element().textContent ?? '';
  const isWarning = () => element().querySelector('mat-card')!.classList.contains('warning');

  const minimise = () => element().querySelector<HTMLButtonElement>('button.minimise')!;
  const content = () => element().querySelector<HTMLElement>('mat-card-content')!;
  const warningIcon = () => element().querySelector('.minimised-warning');

  async function toggleMinimised(): Promise<void> {
    minimise().click();
    await fixture.whenStable();
  }

  it('shows nothing but the field until a time has been entered', () => {
    expect(text()).toContain('Arrival conditions');
    expect(text()).not.toContain('Runway heading');
    expect(isWarning()).toBe(false);
  });

  it('works out the wind components at the entered time from the forecast', async () => {
    await enter('20:00');

    expect(text()).toContain('Arrival 1 Dec, 20:00 UTC');
    expect(text()).toContain('Forecast wind 200° at 15 kt, gusting 25 kt');
    expect(text()).toContain('14 kt Headwind · 5 kt from Left');
    expect(isWarning()).toBe(false);
  });

  it('turns red and says why when the prevailing wind is a tailwind', async () => {
    await enter('10:00');

    expect(text()).toContain('10 kt Tailwind');
    expect(text()).toContain('Tailwind of 10 kt');
    expect(isWarning()).toBe(true);
  });

  it('turns red when a temporary or probable condition warns, though the prevailing wind does not', async () => {
    await enter('02:00');

    expect(text()).toContain('14 kt Headwind');
    expect(text()).toContain('Temporary and probable conditions');
    expect(text()).toContain('Crosswind of 21 kt, above 15 kt');
    expect(isWarning()).toBe(true);
  });

  it('can be minimised to its header and shown again, keeping what was entered', async () => {
    await enter('20:00');

    await toggleMinimised();
    expect(content().hidden).toBe(true);
    expect(minimise().getAttribute('aria-expanded')).toBe('false');

    await toggleMinimised();
    expect(content().hidden).toBe(false);
    expect(element().querySelector('input')!.value).toBe('20:00');
    expect(text()).toContain('Forecast wind 200° at 15 kt');
  });

  it('offers the help only while it is not minimised', async () => {
    expect(element().querySelector('app-arrival-help')).not.toBeNull();

    await toggleMinimised();
    expect(element().querySelector('app-arrival-help')).toBeNull();

    await toggleMinimised();
    expect(element().querySelector('app-arrival-help')).not.toBeNull();
  });

  it('shows a warning icon and stays red while minimised, but only when a warning applies', async () => {
    await enter('10:00');
    expect(warningIcon()).toBeNull();

    await toggleMinimised();
    expect(warningIcon()).not.toBeNull();
    expect(isWarning()).toBe(true);

    await toggleMinimised();
    await enter('20:00');
    await toggleMinimised();
    expect(warningIcon()).toBeNull();
  });
});
