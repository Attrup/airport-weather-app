import { TestBed } from '@angular/core/testing';
import { Taf, TafGroup, TafGroupKind } from '../../../../core/models/airport-weather.model';
import { TafDisplay } from './taf-display';

function group(kind: TafGroupKind, validFrom: string, validTo: string): TafGroup {
  return {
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
}

describe('TafDisplay', () => {
  const taf: Taf = {
    station: 'ekch',
    issuedAt: '2026-11-30T17:27:00+00:00',
    validFrom: '2026-11-30T18:00:00+00:00',
    validTo: '2026-12-01T18:00:00+00:00',
    rawTaf: 'TAF EKCH 301727Z 3018/0118 20010KT 9000 BKN007',
    periods: [
      group('Base', '2026-11-30T18:00:00+00:00', '2026-12-01T09:00:00+00:00'),
      group('Becoming', '2026-12-01T09:00:00+00:00', '2026-12-01T18:00:00+00:00'),
    ],
    variations: [group('Temporary', '2026-11-30T20:00:00+00:00', '2026-11-30T22:00:00+00:00')],
  };

  async function render(forecast: Taf, icao = 'EKCH'): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(TafDisplay);
    fixture.componentRef.setInput('icao', icao);
    fixture.componentRef.setInput('taf', forecast);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows when the forecast was issued and how long it is valid', async () => {
    const text = (await render(taf)).textContent ?? '';

    expect(text).toContain('Forecast for EKCH');
    expect(text).toContain('Issued 30 Nov 2026, 17:27 UTC');
    expect(text).toContain('Valid 30 Nov, 18:00 – 1 Dec, 18:00 UTC');
  });

  it('lists the periods in order with each variation under the period it starts in', async () => {
    const element = await render(taf);

    const labels = Array.from(element.querySelectorAll('.label')).map((label) => label.textContent);
    expect(labels).toEqual(['Initial conditions', 'Temporary', 'Gradually becoming']);
    expect(element.querySelectorAll('.variations app-taf-group-card')).toHaveLength(1);
  });

  it('shows the raw forecast text', async () => {
    const text = (await render(taf)).textContent ?? '';

    expect(text).toContain('Raw TAF');
    expect(text).toContain('TAF EKCH 301727Z 3018/0118 20010KT 9000 BKN007');
  });

  it('names the station only when the forecast is for another airport', async () => {
    expect((await render(taf)).textContent).not.toContain('nearby station');
    expect((await render({ ...taf, station: 'ekah' })).textContent).toContain(
      'nearby station EKAH',
    );
  });

  it('says so when the forecast has no groups', async () => {
    const text = (await render({ ...taf, periods: [], variations: [] })).textContent ?? '';

    expect(text).toContain('The forecast has no groups.');
  });
});
