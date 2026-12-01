import { TafGroup } from '../../../../core/models/airport-weather.model';

export interface TimelineEntry {
  /** A group of the timeline of prevailing conditions; null only for variations without any period. */
  period: TafGroup | null;
  /** The variations that start during the period, ordered by start time. */
  variations: TafGroup[];
}

/**
 * Places each variation under the period it starts in, so the forecast can be read as a timeline
 * with the temporary and probable deviations shown where they happen. A variation that spans
 * several periods is placed under the first of them. One that starts before the first period, or
 * without a start time, is placed under the first period.
 */
export function placeVariations(periods: TafGroup[], variations: TafGroup[]): TimelineEntry[] {
  if (periods.length === 0) {
    return variations.length === 0 ? [] : [{ period: null, variations: byStart(variations) }];
  }

  const entries: TimelineEntry[] = periods.map((period) => ({ period, variations: [] }));

  for (const variation of byStart(variations)) {
    const start = toTime(variation.validFrom);
    const host = [...entries].reverse().find((entry) => toTime(entry.period?.validFrom) <= start);
    (host ?? entries[0]).variations.push(variation);
  }

  return entries;
}

function byStart(groups: TafGroup[]): TafGroup[] {
  return [...groups].sort((a, b) => toTime(a.validFrom) - toTime(b.validFrom));
}

// A missing time sorts first.
function toTime(value: string | null | undefined): number {
  return value ? Date.parse(value) : Number.NEGATIVE_INFINITY;
}
