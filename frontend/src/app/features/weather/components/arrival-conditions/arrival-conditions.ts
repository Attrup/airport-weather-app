import { Component, computed, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Taf } from '../../../../core/models/airport-weather.model';
import { ArrivalWind, calculateArrivalWind, hasWarnings } from '../../../../core/wind/arrival-wind';
import { ArrivalHelp } from './components/arrival-help/arrival-help';
import { ArrivalTimeForm } from './components/arrival-time-form/arrival-time-form';
import { ArrivalWindResult } from './components/arrival-wind-result/arrival-wind-result';

/**
 * A panel that floats over the bottom of the window, like a chat window. It works out the wind at the time of
 * arrival from the forecast, and its outline turns red when a warning applies. It can be minimised to its header,
 * which then still shows that a warning applies.
 */
@Component({
  selector: 'app-arrival-conditions',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    ArrivalHelp,
    ArrivalTimeForm,
    ArrivalWindResult,
  ],
  templateUrl: './arrival-conditions.html',
  styleUrls: ['../shared/card-icon.css', './arrival-conditions.css'],
})
export class ArrivalConditions {
  readonly taf = input.required<Taf>();
  readonly runwayHeadingDegrees = input.required<number>();

  protected readonly minimised = signal(false);
  protected readonly arrival = signal<ArrivalWind | undefined>(undefined);
  protected readonly hasWarning = computed(() => {
    const arrival = this.arrival();
    return arrival !== undefined && hasWarnings(arrival);
  });

  protected toggleMinimised(): void {
    this.minimised.update((minimised) => !minimised);
  }

  protected calculate(arrivalTime: Date): void {
    this.arrival.set(calculateArrivalWind(this.taf(), this.runwayHeadingDegrees(), arrivalTime));
  }
}
