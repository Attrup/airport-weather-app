import { Taf, TafGroup, Wind, WindComponents } from '../models/airport-weather.model';
import { calculateWindComponents, toWholeKnots } from './wind-components';

// The limits at which a warning is shown for the wind at the time of arrival: if the tailwind is above 0 kt,
// the crosswind above 15 kt or the headwind above 50 kt.
export const TAILWIND_LIMIT_KNOTS = 0;
export const CROSSWIND_LIMIT_KNOTS = 15;
export const HEADWIND_LIMIT_KNOTS = 50;

export type ArrivalTimeResult = { time: Date } | { error: 'invalid-time' | 'outside-forecast' };

/**
 * Turns a time of day in UTC, such as "17:50", into the moment of the arrival: the earliest moment within the
 * validity of the forecast that is not in the past. A forecast covers about 24 to 30 hours, so a time of day can
 * happen once or twice in it. The start of the validity is included and the end is not, and the current minute
 * is not yet in the past.
 */
export function resolveArrivalTime(
  timeOfDay: string,
  forecast: Pick<Taf, 'validFrom' | 'validTo'>,
  now: Date,
): ArrivalTimeResult {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeOfDay.trim());
  if (!match || !forecast.validFrom || !forecast.validTo) {
    return { error: match ? 'outside-forecast' : 'invalid-time' };
  }

  const validFrom = Date.parse(forecast.validFrom);
  const validTo = Date.parse(forecast.validTo);
  const startOfThisMinute = Math.floor(now.getTime() / 60_000) * 60_000;
  const validityStart = new Date(validFrom);

  for (let day = 0; day <= 2; day++) {
    const candidate = Date.UTC(
      validityStart.getUTCFullYear(),
      validityStart.getUTCMonth(),
      validityStart.getUTCDate() + day,
      Number(match[1]),
      Number(match[2]),
    );
    if (candidate >= validFrom && candidate < validTo && candidate >= startOfThisMinute) {
      return { time: new Date(candidate) };
    }
  }
  return { error: 'outside-forecast' };
}

export type WarningKind = 'tailwind' | 'crosswind' | 'headwind';

export interface ArrivalWarning {
  kind: WarningKind;
  /** The size of the component in whole knots. */
  knots: number;
}

export interface ArrivalWindLine {
  /** The forecast group that the wind is taken from. */
  group: TafGroup;
  wind: Wind;
  /** Null when the wind has no direction, as for a variable wind. */
  components: WindComponents | null;
  warnings: ArrivalWarning[];
}

export interface ArrivalWind {
  arrivalTime: Date;
  /** The wind of the prevailing forecast, or null when no period covers the time or none states a wind. */
  prevailing: ArrivalWindLine | null;
  /**
   * The temporary and probable conditions that cover the time and state a wind that differs from the prevailing
   * wind, in order of start time.
   */
  variations: ArrivalWindLine[];
}

/**
 * The wind at the time of arrival according to the forecast, relative to the runway heading.
 *
 * The prevailing wind is the one of the period that covers the time. A period that does not state a wind has the
 * wind of the period before it, as an unstated value is unchanged. Temporary and probable groups that cover the time
 * are listed apart from it, as they only deviate from the prevailing weather. One that states the same wind as the
 * prevailing wind deviates in nothing that is shown, so it is left out.
 */
export function calculateArrivalWind(
  forecast: Pick<Taf, 'periods' | 'variations'>,
  runwayHeadingDegrees: number,
  arrivalTime: Date,
): ArrivalWind {
  const time = arrivalTime.getTime();
  const covers = (group: TafGroup) =>
    group.validFrom !== null &&
    group.validTo !== null &&
    Date.parse(group.validFrom) <= time &&
    time < Date.parse(group.validTo);

  const periods = byStart(forecast.periods);
  let coveringIndex = periods.length - 1;
  while (coveringIndex >= 0 && !covers(periods[coveringIndex])) {
    coveringIndex--;
  }

  let prevailing: ArrivalWindLine | null = null;
  for (let i = coveringIndex; i >= 0 && !prevailing; i--) {
    prevailing = toLine(periods[i], runwayHeadingDegrees);
  }

  return {
    arrivalTime,
    prevailing,
    variations: byStart(forecast.variations)
      .filter(covers)
      .flatMap((group) => toLine(group, runwayHeadingDegrees) ?? [])
      .filter((line) => !prevailing || !isSameWind(line.wind, prevailing.wind)),
  };
}

/** The warnings for wind components, judged on whole knots, as they are displayed. */
export function windWarnings(components: WindComponents): ArrivalWarning[] {
  const headwind = toWholeKnots(components.headwindKnots ?? 0);
  const crosswind = Math.abs(toWholeKnots(components.crosswindKnots ?? 0));

  const warnings: ArrivalWarning[] = [];
  if (-headwind > TAILWIND_LIMIT_KNOTS) {
    warnings.push({ kind: 'tailwind', knots: -headwind });
  }
  if (crosswind > CROSSWIND_LIMIT_KNOTS) {
    warnings.push({ kind: 'crosswind', knots: crosswind });
  }
  if (headwind > HEADWIND_LIMIT_KNOTS) {
    warnings.push({ kind: 'headwind', knots: headwind });
  }
  return warnings;
}

export function describeWarning(warning: ArrivalWarning): string {
  switch (warning.kind) {
    case 'tailwind':
      return `Tailwind of ${warning.knots} kt`;
    case 'crosswind':
      return `Crosswind of ${warning.knots} kt, above ${CROSSWIND_LIMIT_KNOTS} kt`;
    case 'headwind':
      return `Headwind of ${warning.knots} kt, above ${HEADWIND_LIMIT_KNOTS} kt`;
  }
}

export function hasWarnings(arrival: ArrivalWind): boolean {
  return [arrival.prevailing, ...arrival.variations].some(
    (line) => (line?.warnings.length ?? 0) > 0,
  );
}

// A group states a wind when it has a speed. A wind without a direction is variable, so it has no components.
function toLine(group: TafGroup, runwayHeadingDegrees: number): ArrivalWindLine | null {
  const wind = group.wind;
  if (!wind || wind.speedKnots === null) {
    return null;
  }

  const components = calculateWindComponents(
    wind.speedKnots,
    wind.directionDegrees,
    runwayHeadingDegrees,
  );
  return { group, wind, components, warnings: components ? windWarnings(components) : [] };
}

// Speed, direction and gust are all shown, so a change in any of them is a difference.
function isSameWind(a: Wind, b: Wind): boolean {
  return (
    a.speedKnots === b.speedKnots &&
    a.directionDegrees === b.directionDegrees &&
    a.gustKnots === b.gustKnots
  );
}

function byStart(groups: TafGroup[]): TafGroup[] {
  const start = (group: TafGroup) => (group.validFrom ? Date.parse(group.validFrom) : -Infinity);
  return [...groups].sort((a, b) => start(a) - start(b));
}
