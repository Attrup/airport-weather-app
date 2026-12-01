import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Temperature } from '../../../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../../../core/pipes/na.pipe';

@Component({
  selector: 'app-temperature-card',
  imports: [MatCardModule, DecimalPipe, NaPipe],
  templateUrl: './temperature-card.html',
  styleUrl: '../weather-card.css',
})
export class TemperatureCard {
  readonly temperature = input.required<Temperature | null>();
}
