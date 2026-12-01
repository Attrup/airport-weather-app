import { Wind, WindComponents } from '../models/airport-weather.model';

/**
 * The wind relative to a runway heading, in knots. This is the same calculation as the backend does for the
 * METAR, with the same signs: a negative headwind is a tailwind and a negative crosswind is a wind from the left.
 *
 * The direction is where the wind comes from, so a wind from the runway heading is a headwind. Returns null when
 * the speed or the direction is missing, for example for a variable wind.
 */
export function calculateWindComponents(
  speedKnots: number | null | undefined,
  directionDegrees: number | null | undefined,
  runwayHeadingDegrees: number,
): WindComponents | null {
  if (speedKnots === null || speedKnots === undefined) {
    return null;
  }
  if (directionDegrees === null || directionDegrees === undefined) {
    return null;
  }

  const delta = ((directionDegrees - runwayHeadingDegrees) * Math.PI) / 180;
  return {
    headwindKnots: speedKnots * Math.cos(delta),
    crosswindKnots: speedKnots * Math.sin(delta),
  };
}

/**
 * Rounds to whole knots, as the wind is displayed. Use it before comparing a component with a limit, so that
 * what is judged is what is shown, and an exact 90° wind does not turn into a tailwind of 0.0000000000000004 kt.
 */
export function toWholeKnots(knots: number): number {
  return Math.round(knots) || 0; // `|| 0` turns -0 into 0
}

/** Describes a headwind component, e.g. "12 kt Headwind" or "9 kt Tailwind", or null when it is missing. */
export function describeHeadwind(knots: number | null | undefined): string | null {
  return describe(knots, 'Headwind', 'Tailwind');
}

/** Describes a crosswind component, e.g. "5 kt from Right" or "6 kt from Left", or null when it is missing. */
export function describeCrosswind(knots: number | null | undefined): string | null {
  return describe(knots, 'from Right', 'from Left');
}

/** Describes a forecast wind, e.g. "200° at 15 kt, gusting 25 kt", or "variable at 5 kt" when it has no direction. */
export function describeWind(wind: Wind): string {
  const direction = wind.directionDegrees === null ? 'variable' : `${wind.directionDegrees}°`;
  const gust = wind.gustKnots === null ? '' : `, gusting ${Math.round(wind.gustKnots)} kt`;
  return `${direction} at ${Math.round(wind.speedKnots ?? 0)} kt${gust}`;
}

function describe(
  knots: number | null | undefined,
  positiveLabel: string,
  negativeLabel: string,
): string | null {
  if (knots === null || knots === undefined) {
    return null;
  }

  // A value that is shown as 0 has no direction.
  const wholeKnots = toWholeKnots(knots);
  if (wholeKnots === 0) {
    return '0 kt';
  }
  return `${Math.abs(wholeKnots)} kt ${wholeKnots > 0 ? positiveLabel : negativeLabel}`;
}
