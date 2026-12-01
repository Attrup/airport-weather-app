import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { Wind } from '../../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../../core/pipes/na.pipe';

@Component({
  selector: 'app-wind-values',
  imports: [DecimalPipe, NaPipe],
  templateUrl: './wind-values.html',
  styleUrl: '../rows.css',
})
export class WindValues {
  readonly wind = input.required<Wind | null>();
}
