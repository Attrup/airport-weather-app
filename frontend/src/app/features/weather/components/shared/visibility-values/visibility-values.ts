import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { Visibility } from '../../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../../core/pipes/na.pipe';

@Component({
  selector: 'app-visibility-values',
  imports: [DecimalPipe, NaPipe],
  templateUrl: './visibility-values.html',
  styleUrl: '../rows.css',
})
export class VisibilityValues {
  readonly visibility = input.required<Visibility | null>();
}
