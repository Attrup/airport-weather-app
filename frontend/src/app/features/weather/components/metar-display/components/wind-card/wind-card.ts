import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Wind } from '../../../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../../../core/pipes/na.pipe';

@Component({
  selector: 'app-wind-card',
  imports: [MatCardModule, MatIconModule, DecimalPipe, NaPipe],
  templateUrl: './wind-card.html',
  styleUrl: '../weather-card.css',
})
export class WindCard {
  readonly wind = input.required<Wind | null>();
}
