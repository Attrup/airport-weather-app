import { Component, computed, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { WindComponents } from '../../../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../../../core/pipes/na.pipe';

/** Describes a signed wind component, e.g. "12 kt Headwind", or null when it is missing. */
function describe(
  knots: number | null | undefined,
  positiveLabel: string,
  negativeLabel: string,
): string | null {
  if (knots === null || knots === undefined) {
    return null;
  }

  // Round first, so that a value that displays as 0 gets no direction.
  const rounded = Math.round(knots);
  if (rounded === 0) {
    return '0 kt';
  }
  return `${Math.abs(rounded)} kt ${rounded > 0 ? positiveLabel : negativeLabel}`;
}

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
    describe(this.windComponents()?.headwindKnots, 'Headwind', 'Tailwind'),
  );
  protected readonly crosswind = computed(() =>
    describe(this.windComponents()?.crosswindKnots, 'from Right', 'from Left'),
  );
}
