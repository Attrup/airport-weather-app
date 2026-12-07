import { TafGroup, TafGroupKind } from '../../../../core/models/airport-weather.model';
import { placeVariations } from './taf-timeline';

function group(kind: TafGroupKind, validFrom: string | null, validTo: string | null): TafGroup {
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

describe('placeVariations', () => {
  const first = group('Base', '2026-11-30T18:00:00+00:00', '2026-12-01T09:00:00+00:00');
  const second = group('Becoming', '2026-12-01T09:00:00+00:00', '2026-12-01T18:00:00+00:00');

  it('places a variation under the period it starts in, in order of start time', () => {
    const late = group('Temporary', '2026-12-01T12:00:00+00:00', '2026-12-01T14:00:00+00:00');
    const early = group('Probable', '2026-11-30T20:00:00+00:00', '2026-11-30T22:00:00+00:00');
    const earlier = group('Temporary', '2026-11-30T19:00:00+00:00', '2026-11-30T21:00:00+00:00');

    const entries = placeVariations([first, second], [late, early, earlier]);

    expect(entries.map((entry) => entry.period)).toEqual([first, second]);
    expect(entries[0].variations).toEqual([earlier, early]);
    expect(entries[1].variations).toEqual([late]);
  });

  it('places a variation that spans several periods under the first of them', () => {
    const spanning = group('Temporary', '2026-12-01T08:00:00+00:00', '2026-12-01T10:00:00+00:00');

    const entries = placeVariations([first, second], [spanning]);

    expect(entries[0].variations).toEqual([spanning]);
    expect(entries[1].variations).toEqual([]);
  });

  it('places a variation without a usable start under the first period', () => {
    const early = group('Temporary', '2026-11-30T10:00:00+00:00', '2026-11-30T12:00:00+00:00');
    const unknown = group('Probable', null, null);

    const entries = placeVariations([first, second], [early, unknown]);

    expect(entries[0].variations).toHaveLength(2);
    expect(entries[1].variations).toEqual([]);
  });

  it('keeps variations that have no period to belong to', () => {
    const variation = group('Temporary', '2026-12-01T12:00:00+00:00', '2026-12-01T14:00:00+00:00');

    expect(placeVariations([], [variation])).toEqual([{ period: null, variations: [variation] }]);
    expect(placeVariations([], [])).toEqual([]);
  });
});
