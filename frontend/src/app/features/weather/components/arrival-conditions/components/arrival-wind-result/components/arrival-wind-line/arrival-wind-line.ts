import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { kindLabel, timeRange } from '../../../../../../../../core/taf/taf-format';
import {
  ArrivalWindLine as Line,
  describeWarning,
} from '../../../../../../../../core/wind/arrival-wind';
import {
  describeCrosswind,
  describeHeadwind,
  describeWind,
} from '../../../../../../../../core/wind/wind-components';

/** The wind of one forecast group at the time of arrival, its components and any warnings. */
@Component({
  selector: 'app-arrival-wind-line',
  imports: [MatIconModule],
  templateUrl: './arrival-wind-line.html',
  styleUrl: './arrival-wind-line.css',
})
export class ArrivalWindLine {
  readonly line = input.required<Line>();

  protected readonly label = computed(() =>
    kindLabel(this.line().group.kind, this.line().group.probabilityPercent),
  );
  protected readonly range = computed(() =>
    timeRange(this.line().group.validFrom, this.line().group.validTo),
  );
  protected readonly wind = computed(() => describeWind(this.line().wind));
  protected readonly headwind = computed(() =>
    describeHeadwind(this.line().components?.headwindKnots),
  );
  protected readonly crosswind = computed(() =>
    describeCrosswind(this.line().components?.crosswindKnots),
  );
  protected readonly warnings = computed(() => this.line().warnings.map(describeWarning));
}
