import { TafGroup, TafGroupKind, Wind } from '../models/airport-weather.model';
import {
  ArrivalWind,
  calculateArrivalWind,
  describeWarning,
  hasWarnings,
  resolveArrivalTime,
  windWarnings,
} from './arrival-wind';

const utc = (value: string) => new Date(`${value}:00Z`);

describe('resolveArrivalTime', () => {
  const forecast = { validFrom: '2026-12-01T18:00:00+00:00', validTo: '2026-12-02T18:00:00+00:00' };
  const resolve = (time: string, now: string, valid = forecast) =>
    resolveArrivalTime(time, valid, utc(now));

  it.each([
    ['20:00', '2026-12-01T17:40', '2026-12-01T20:00'],
    ['06:30', '2026-12-01T17:40', '2026-12-02T06:30'],
    ['17:50', '2026-12-01T17:40', '2026-12-02T17:50'], // before the forecast starts today, so tomorrow
    ['18:00', '2026-12-01T17:40', '2026-12-01T18:00'], // the start of the validity is included
  ])('takes %s to be the moment %s -> %s', (time, now, expected) => {
    expect(resolve(time, now)).toEqual({ time: utc(expected) });
  });

  it('takes the earliest moment that is not in the past when the time happens twice', () => {
    const long = { validFrom: '2026-12-01T18:00:00+00:00', validTo: '2026-12-03T00:00:00+00:00' };

    expect(resolve('20:00', '2026-12-01T19:00', long)).toEqual({ time: utc('2026-12-01T20:00') });
    expect(resolve('20:00', '2026-12-01T21:00', long)).toEqual({ time: utc('2026-12-02T20:00') });
  });

  it('does not count the current minute as the past', () => {
    const now = new Date('2026-12-01T20:00:30Z');

    expect(resolveArrivalTime('20:00', forecast, now)).toEqual({ time: utc('2026-12-01T20:00') });
  });

  it.each([
    ['09:00', '2026-12-02T10:00'], // only in the past
    ['18:00', '2026-12-01T20:00'], // 18:00 tomorrow is where the validity ends, which is not included
  ])('finds no moment in the forecast for %s at %s', (time, now) => {
    expect(resolve(time, now)).toEqual({ error: 'outside-forecast' });
  });

  it('finds no moment when the forecast has no validity', () => {
    expect(
      resolveArrivalTime('20:00', { validFrom: null, validTo: null }, utc('2026-12-01T17:40')),
    ).toEqual({
      error: 'outside-forecast',
    });
  });

  it.each(['', 'abc', '24:00', '12:60', '9:30', '12:30:15'])('rejects "%s" as a time', (time) => {
    expect(resolve(time, '2026-12-01T17:40')).toEqual({ error: 'invalid-time' });
  });
});

describe('calculateArrivalWind', () => {
  const runway = 220;

  function group(
    kind: TafGroupKind,
    validFrom: string,
    validTo: string,
    wind: Partial<Wind> | null,
  ): TafGroup {
    return {
      kind,
      probabilityPercent: null,
      validFrom,
      validTo,
      flightRules: null,
      flightCategory: null,
      wind: wind && { speedKnots: null, directionDegrees: null, gustKnots: null, ...wind },
      visibility: null,
      cloudLayers: null,
      weather: null,
      rawText: null,
    };
  }

  const base = group('Base', '2026-12-01T18:00:00+00:00', '2026-12-02T09:00:00+00:00', {
    speedKnots: 15,
    directionDegrees: 200,
    gustKnots: 25,
  });
  const becoming = group('Becoming', '2026-12-02T09:00:00+00:00', '2026-12-02T18:00:00+00:00', {
    speedKnots: 10,
    directionDegrees: 250,
  });

  it('takes the wind of the period that covers the time', () => {
    const arrival = calculateArrivalWind(
      { periods: [base, becoming], variations: [] },
      runway,
      utc('2026-12-01T20:00'),
    );

    expect(arrival.prevailing?.group).toBe(base);
    expect(arrival.prevailing?.wind.gustKnots).toBe(25);
    expect(arrival.prevailing?.components?.headwindKnots).toBeCloseTo(14.1, 1);
    expect(arrival.prevailing?.components?.crosswindKnots).toBeCloseTo(-5.13, 2);
  });

  it('starts a period at its start time', () => {
    const arrival = calculateArrivalWind(
      { periods: [base, becoming], variations: [] },
      runway,
      utc('2026-12-02T09:00'),
    );

    expect(arrival.prevailing?.group).toBe(becoming);
    expect(arrival.prevailing?.components?.headwindKnots).toBeCloseTo(8.66, 2);
    expect(arrival.prevailing?.components?.crosswindKnots).toBeCloseTo(5, 2);
  });

  it('uses the wind of the period before when a period does not state one', () => {
    const unchanged = { ...becoming, wind: null };

    const arrival = calculateArrivalWind(
      { periods: [base, unchanged], variations: [] },
      runway,
      utc('2026-12-02T12:00'),
    );

    expect(arrival.prevailing?.group).toBe(base);
  });

  it('has no prevailing wind when no period covers the time or none states a wind', () => {
    const noWind = { ...base, wind: null };

    expect(
      calculateArrivalWind({ periods: [base], variations: [] }, runway, utc('2026-12-03T12:00'))
        .prevailing,
    ).toBeNull();
    expect(
      calculateArrivalWind({ periods: [noWind], variations: [] }, runway, utc('2026-12-01T20:00'))
        .prevailing,
    ).toBeNull();
  });

  it('has no components for a variable wind', () => {
    const variable = { ...base, wind: { speedKnots: 5, directionDegrees: null, gustKnots: null } };

    const line = calculateArrivalWind(
      { periods: [variable], variations: [] },
      runway,
      utc('2026-12-01T20:00'),
    ).prevailing;

    expect(line?.wind.speedKnots).toBe(5);
    expect(line?.components).toBeNull();
    expect(line?.warnings).toEqual([]);
  });

  it('lists the variations that cover the time and state a wind, apart from the prevailing wind', () => {
    const later = group('Temporary', '2026-12-02T02:00:00+00:00', '2026-12-02T04:00:00+00:00', {
      speedKnots: 20,
      directionDegrees: 180,
    });
    const earlier = group('Probable', '2026-12-02T01:00:00+00:00', '2026-12-02T03:00:00+00:00', {
      speedKnots: 20,
      directionDegrees: 180,
      gustKnots: 35,
    });
    const statesNoWind = group(
      'Temporary',
      '2026-12-02T01:00:00+00:00',
      '2026-12-02T03:00:00+00:00',
      null,
    );
    const elsewhere = group('Temporary', '2026-12-02T05:00:00+00:00', '2026-12-02T07:00:00+00:00', {
      speedKnots: 30,
      directionDegrees: 180,
    });

    const arrival = calculateArrivalWind(
      { periods: [base], variations: [later, elsewhere, statesNoWind, earlier] },
      runway,
      utc('2026-12-02T02:30'),
    );

    expect(arrival.prevailing?.group).toBe(base);
    expect(arrival.variations.map((line) => line.group)).toEqual([earlier, later]);
    expect(arrival.variations[0].wind.gustKnots).toBe(35);
    expect(arrival.variations[0].components?.headwindKnots).toBeCloseTo(15.32, 2);
    expect(arrival.variations[0].components?.crosswindKnots).toBeCloseTo(-12.86, 2);
  });

  it('leaves out the variations that state the same wind as the prevailing wind', () => {
    const wind = { speedKnots: 15, directionDegrees: 200, gustKnots: 25 };
    const same = group('Temporary', '2026-12-02T01:00:00+00:00', '2026-12-02T03:00:00+00:00', wind);
    const gustier = group('Probable', '2026-12-02T01:00:00+00:00', '2026-12-02T03:00:00+00:00', {
      ...wind,
      gustKnots: 35,
    });
    const turned = group('Temporary', '2026-12-02T01:00:00+00:00', '2026-12-02T03:00:00+00:00', {
      ...wind,
      directionDegrees: 210,
    });

    const arrival = calculateArrivalWind(
      { periods: [base], variations: [same, gustier, turned] },
      runway,
      utc('2026-12-02T02:00'),
    );

    expect(arrival.variations.map((line) => line.group)).toEqual([gustier, turned]);
  });

  it('lists a variation when the forecast has no prevailing wind to compare it with', () => {
    const noWind = group('Base', '2026-12-01T18:00:00+00:00', '2026-12-02T09:00:00+00:00', null);
    const variation = group('Temporary', '2026-12-02T01:00:00+00:00', '2026-12-02T03:00:00+00:00', {
      speedKnots: 15,
    });

    const arrival = calculateArrivalWind(
      { periods: [noWind], variations: [variation] },
      runway,
      utc('2026-12-02T02:00'),
    );

    expect(arrival.variations.map((line) => line.group)).toEqual([variation]);
  });
});

describe('windWarnings', () => {
  const warnings = (headwindKnots: number, crosswindKnots: number) =>
    windWarnings({ headwindKnots, crosswindKnots });

  it.each([
    [-3, 0, [{ kind: 'tailwind', knots: 3 }]],
    [10, 16, [{ kind: 'crosswind', knots: 16 }]],
    [10, -16, [{ kind: 'crosswind', knots: 16 }]], // from the left as well
    [51, 0, [{ kind: 'headwind', knots: 51 }]],
    [
      -2,
      -20,
      [
        { kind: 'tailwind', knots: 2 },
        { kind: 'crosswind', knots: 20 },
      ],
    ],
  ])('warns for a headwind of %f and a crosswind of %f', (headwind, crosswind, expected) => {
    expect(warnings(headwind, crosswind)).toEqual(expected);
  });

  it.each([
    [0, 0],
    [12, 15], // the limits themselves are not exceeded
    [50, -15],
    [-0.4, 15.4], // judged as displayed: 0 kt and 15 kt
    [50.4, 0],
    [4.3e-16, 12], // floating point noise from an exact 90 degree wind is no tailwind
    [-4.3e-16, 12],
  ])('does not warn for a headwind of %f and a crosswind of %f', (headwind, crosswind) => {
    expect(warnings(headwind, crosswind)).toEqual([]);
  });
});

describe('describeWarning and hasWarnings', () => {
  it('words each warning', () => {
    expect(describeWarning({ kind: 'tailwind', knots: 3 })).toBe('Tailwind of 3 kt');
    expect(describeWarning({ kind: 'crosswind', knots: 18 })).toBe(
      'Crosswind of 18 kt, above 15 kt',
    );
    expect(describeWarning({ kind: 'headwind', knots: 52 })).toBe('Headwind of 52 kt, above 50 kt');
  });

  it('has warnings when the prevailing wind or a variation has one', () => {
    const line = (warningCount: number) =>
      ({
        warnings: Array(warningCount).fill({ kind: 'tailwind', knots: 1 }),
      }) as ArrivalWind['variations'][number];
    const arrival = (prevailing: number | null, variation: number[]): ArrivalWind => ({
      arrivalTime: new Date(),
      prevailing: prevailing === null ? null : line(prevailing),
      variations: variation.map(line),
    });

    expect(hasWarnings(arrival(0, []))).toBe(false);
    expect(hasWarnings(arrival(null, [0]))).toBe(false);
    expect(hasWarnings(arrival(1, []))).toBe(true);
    expect(hasWarnings(arrival(0, [0, 1]))).toBe(true);
  });
});
