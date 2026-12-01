import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Taf } from '../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../core/pipes/na.pipe';
import { RawTextCard } from '../shared/raw-text-card/raw-text-card';
import { TafGroupCard } from './components/taf-group-card/taf-group-card';
import { placeVariations } from './taf-timeline';

@Component({
  selector: 'app-taf-display',
  imports: [DatePipe, NaPipe, TafGroupCard, RawTextCard],
  templateUrl: './taf-display.html',
  styleUrl: './taf-display.css',
})
export class TafDisplay {
  readonly icao = input.required<string>();
  readonly taf = input.required<Taf>();

  protected readonly timeline = computed(() =>
    placeVariations(this.taf().periods, this.taf().variations),
  );

  // The forecast can come from another station than the airport that was asked for.
  protected readonly station = computed(() => {
    const station = this.taf().station;
    return station && station.toLowerCase() !== this.icao().toLowerCase()
      ? station.toUpperCase()
      : null;
  });
}
