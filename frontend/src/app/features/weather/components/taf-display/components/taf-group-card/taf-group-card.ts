import { Component, computed, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { FlightRules, TafGroup } from '../../../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../../../core/pipes/na.pipe';
import { kindLabel, timeRange } from '../../../../../../core/taf/taf-format';
import { FlightCategoryChip } from '../../../shared/flight-category-chip/flight-category-chip';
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

@Component({
  selector: 'app-taf-group-card',
  imports: [
    MatCardModule,
    NaPipe,
    FlightCategoryChip,
    WindValues,
    VisibilityValues,
    CloudLayersList,
  ],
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
