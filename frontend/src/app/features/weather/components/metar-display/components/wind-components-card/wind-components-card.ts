import { Component, computed, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { WindComponents } from '../../../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../../../core/pipes/na.pipe';
import { describeCrosswind, describeHeadwind } from '../../../../../../core/wind/wind-components';

@Component({
  selector: 'app-wind-components-card',
  imports: [MatCardModule, MatIconModule, NaPipe],
  templateUrl: './wind-components-card.html',
  styleUrls: [
    '../../../shared/card-icon.css',
    '../../../shared/rows.css',
    './wind-components-card.css',
  ],
})
export class WindComponentsCard {
  readonly windComponents = input.required<WindComponents | null>();
  readonly runwayHeadingDegrees = input.required<number>();

  protected readonly headwind = computed(() =>
    describeHeadwind(this.windComponents()?.headwindKnots),
  );
  protected readonly crosswind = computed(() =>
    describeCrosswind(this.windComponents()?.crosswindKnots),
  );
}
