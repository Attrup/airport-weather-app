import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Visibility } from '../../../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../../../core/pipes/na.pipe';

@Component({
  selector: 'app-visibility-card',
  imports: [MatCardModule, MatIconModule, DecimalPipe, NaPipe],
  templateUrl: './visibility-card.html',
  styleUrl: '../weather-card.css',
})
export class VisibilityCard {
  readonly visibility = input.required<Visibility | null>();
}
