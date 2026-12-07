import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { Metar } from '../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../core/pipes/na.pipe';
import { FlightCategoryChip } from '../shared/flight-category-chip/flight-category-chip';
import { RawTextCard } from '../shared/raw-text-card/raw-text-card';
import { CloudLayersCard } from './components/cloud-layers-card/cloud-layers-card';
import { PressureCard } from './components/pressure-card/pressure-card';
import { TemperatureCard } from './components/temperature-card/temperature-card';
import { VisibilityCard } from './components/visibility-card/visibility-card';
import { WindCard } from './components/wind-card/wind-card';
import { WindComponentsCard } from './components/wind-components-card/wind-components-card';

@Component({
  selector: 'app-metar-display',
  imports: [
    DatePipe,
    NaPipe,
    TemperatureCard,
    PressureCard,
    VisibilityCard,
    WindCard,
    WindComponentsCard,
    CloudLayersCard,
    RawTextCard,
    FlightCategoryChip,
  ],
  templateUrl: './metar-display.html',
  styleUrl: './metar-display.css',
})
export class MetarDisplay {
  readonly icao = input.required<string>();
  readonly runwayHeadingDegrees = input.required<number>();
  readonly metar = input.required<Metar>();
}
