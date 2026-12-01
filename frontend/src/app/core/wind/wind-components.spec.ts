import {
  calculateWindComponents,
  describeCrosswind,
  describeHeadwind,
  describeWind,
  toWholeKnots,
} from './wind-components';

describe('calculateWindComponents', () => {
  const runway = 220;

  // The same cases as the backend tests of the METAR, so that the two calculations stay the same.
  it.each([
    [220, 20, 0], // straight down the runway: all headwind
    [40, -20, 0], // from behind: all tailwind
    [310, 0, 20], // 90 degrees to the right: all crosswind from the right
    [130, 0, -20], // 90 degrees to the left: all crosswind from the left
    [250, 17.32, 10], // 30 degrees to the right of the runway heading
  ])('projects a 20 kt wind from %i° onto the runway', (direction, headwind, crosswind) => {
    const result = calculateWindComponents(20, direction, runway)!;

    expect(result.headwindKnots).toBeCloseTo(headwind, 2);
    expect(result.crosswindKnots).toBeCloseTo(crosswind, 2);
  });

  it('handles a heading and a direction on either side of north', () => {
    const result = calculateWindComponents(20, 10, 350)!; // 20 degrees to the right

    expect(result.headwindKnots).toBeCloseTo(18.79, 2);
    expect(result.crosswindKnots).toBeCloseTo(6.84, 2);
  });

  it.each([
    [null, 220],
    [undefined, 220],
    [10, null],
    [10, undefined],
  ])('gives nothing for a wind with speed %s and direction %s', (speed, direction) => {
    expect(calculateWindComponents(speed, direction, runway)).toBeNull();
  });
});

describe('describeHeadwind and describeCrosswind', () => {
  it.each([
    [12.3, '12 kt Headwind'],
    [-8.6, '9 kt Tailwind'],
    [0.4, '0 kt'],
    [-0.4, '0 kt'],
    [null, null],
    [undefined, null],
  ])('describes a headwind of %s as %s', (knots, expected) => {
    expect(describeHeadwind(knots)).toBe(expected);
  });

  it.each([
    [5.4, '5 kt from Right'],
    [-5.6, '6 kt from Left'],
    [4.3e-16, '0 kt'],
    [null, null],
  ])('describes a crosswind of %s as %s', (knots, expected) => {
    expect(describeCrosswind(knots)).toBe(expected);
  });
});

describe('toWholeKnots', () => {
  it('rounds to whole knots and never returns a negative zero', () => {
    expect(toWholeKnots(2.5)).toBe(3);
    expect(toWholeKnots(-2.4)).toBe(-2);
    expect(Object.is(toWholeKnots(-0.4), 0)).toBe(true);
  });
});

describe('describeWind', () => {
  it.each([
    [{ speedKnots: 15, directionDegrees: 200, gustKnots: null }, '200° at 15 kt'],
    [{ speedKnots: 15, directionDegrees: 200, gustKnots: 24.6 }, '200° at 15 kt, gusting 25 kt'],
    [{ speedKnots: 5, directionDegrees: null, gustKnots: null }, 'variable at 5 kt'],
  ])('describes the wind %o as "%s"', (wind, expected) => {
    expect(describeWind(wind)).toBe(expected);
  });
});
