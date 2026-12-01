import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { ArrivalWind } from '../../../../../../core/wind/arrival-wind';
import { ArrivalWindLine } from './components/arrival-wind-line/arrival-wind-line';

/** The wind at the time of arrival: the prevailing forecast, and the temporary and probable conditions below it. */
@Component({
  selector: 'app-arrival-wind-result',
  imports: [DatePipe, ArrivalWindLine],
  templateUrl: './arrival-wind-result.html',
  styleUrl: './arrival-wind-result.css',
})
export class ArrivalWindResult {
  readonly arrival = input.required<ArrivalWind>();
  readonly runwayHeadingDegrees = input.required<number>();
}
