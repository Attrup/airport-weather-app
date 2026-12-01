import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Pressure } from '../../../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../../../core/pipes/na.pipe';

@Component({
  selector: 'app-pressure-card',
  imports: [MatCardModule, MatIconModule, DecimalPipe, NaPipe],
  templateUrl: './pressure-card.html',
  styleUrls: ['../../../shared/card-icon.css', '../../../shared/rows.css', './pressure-card.css'],
})
export class PressureCard {
  readonly pressure = input.required<Pressure | null>();
}
