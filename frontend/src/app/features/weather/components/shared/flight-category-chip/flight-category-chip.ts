import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { FlightCategory } from '../../../../../core/models/airport-weather.model';

const appearances: Record<FlightCategory, { label: string; icon: string; cssClass: string }> = {
  Go: { label: 'Go', icon: 'check_circle', cssClass: 'go' },
  Maybe: { label: 'Maybe', icon: 'error', cssClass: 'maybe' },
  NoGo: { label: 'No-Go', icon: 'warning', cssClass: 'no-go' },
};

/** Shows whether the clouds and the visibility allow a flight. Nothing is shown when it is not known. */
@Component({
  selector: 'app-flight-category-chip',
  imports: [MatIconModule],
  templateUrl: './flight-category-chip.html',
  styleUrl: './flight-category-chip.css',
})
export class FlightCategoryChip {
  readonly category = input<FlightCategory | null>(null);

  protected readonly appearance = computed(() => {
    const category = this.category();
    return category ? appearances[category] : null;
  });
}
