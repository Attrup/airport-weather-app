import { formatDate } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import {
  FlightRules,
  TafGroup,
  TafGroupKind,
} from '../../../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../../../core/pipes/na.pipe';
import { CloudLayersList } from '../../../shared/cloud-layers-list/cloud-layers-list';
import { VisibilityValues } from '../../../shared/visibility-values/visibility-values';
import { WindValues } from '../../../shared/wind-values/wind-values';

const flightRulesLabels: Record<FlightRules, string> = {
  Unknown: 'Unknown',
  Vfr: 'VFR',
  Mvfr: 'MVFR',
  Ifr: 'IFR',
  Lifr: 'LIFR',
};

function kindLabel(kind: TafGroupKind, probabilityPercent: number | null): string {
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
function timeRange(from: string | null, to: string | null): string | null {
  if (!from && !to) {
    return null;
  }

  const format = (value: string | null, pattern: string) =>
    value ? formatDate(value, pattern, 'en-US', 'UTC') : '?';
  const sameDay = from && to && format(from, 'yyyy-MM-dd') === format(to, 'yyyy-MM-dd');

  return `${format(from, 'd MMM, HH:mm')} – ${format(to, sameDay ? 'HH:mm' : 'd MMM, HH:mm')} UTC`;
}

@Component({
  selector: 'app-taf-group-card',
  imports: [MatCardModule, NaPipe, WindValues, VisibilityValues, CloudLayersList],
  templateUrl: './taf-group-card.html',
  styleUrl: './taf-group-card.css',
})
export class TafGroupCard {
  readonly group = input.required<TafGroup>();

  protected readonly label = computed(() =>
    kindLabel(this.group().kind, this.group().probabilityPercent),
  );
  protected readonly range = computed(() =>
    timeRange(this.group().validFrom, this.group().validTo),
  );
  protected readonly flightRules = computed(() => {
    const rules = this.group().flightRules;
    return rules ? { label: flightRulesLabels[rules], cssClass: rules.toLowerCase() } : null;
  });
  protected readonly isVariation = computed(
    () => this.group().kind === 'Temporary' || this.group().kind === 'Probable',
  );
}
