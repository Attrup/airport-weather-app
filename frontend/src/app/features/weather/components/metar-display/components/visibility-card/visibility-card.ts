import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Visibility } from '../../../../../../core/models/airport-weather.model';
import { VisibilityValues } from '../../../shared/visibility-values/visibility-values';

@Component({
  selector: 'app-visibility-card',
  imports: [MatCardModule, MatIconModule, VisibilityValues],
  templateUrl: './visibility-card.html',
  styleUrl: '../../../shared/card-icon.css',
})
export class VisibilityCard {
  readonly visibility = input.required<Visibility | null>();
}
