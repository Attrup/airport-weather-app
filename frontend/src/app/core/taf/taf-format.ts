import { formatDate } from '@angular/common';
import { TafGroupKind } from '../models/airport-weather.model';

/** What a forecast group is, in words. */
export function kindLabel(kind: TafGroupKind, probabilityPercent: number | null): string {
  switch (kind) {
    case 'Base':
      return 'Initial conditions';
    case 'From':
      return 'New conditions';
    case 'Becoming':
      return 'Gradually becoming';
    case 'Temporary':
      return 'Temporary';
    case 'Probable':
      return probabilityPercent === null ? 'Probable' : `${probabilityPercent}% probability`;
  }
}

/** A time range in UTC, leaving out the date of the end when it is the same day as the start. */
export function timeRange(from: string | null, to: string | null): string | null {
  if (!from && !to) {
    return null;
  }

  const format = (value: string | null, pattern: string) =>
    value ? formatDate(value, pattern, 'en-US', 'UTC') : '?';
  const sameDay = from && to && format(from, 'yyyy-MM-dd') === format(to, 'yyyy-MM-dd');

  return `${format(from, 'd MMM, HH:mm')} – ${format(to, sameDay ? 'HH:mm' : 'd MMM, HH:mm')} UTC`;
}
