import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Wind } from '../../../../../../core/models/airport-weather.model';
import { WindValues } from '../../../shared/wind-values/wind-values';

@Component({
  selector: 'app-wind-card',
  imports: [MatCardModule, MatIconModule, WindValues],
  templateUrl: './wind-card.html',
  styleUrl: '../../../shared/card-icon.css',
})
export class WindCard {
  readonly wind = input.required<Wind | null>();
}
