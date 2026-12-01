import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { NaPipe } from '../../../../../../core/pipes/na.pipe';

@Component({
  selector: 'app-raw-metar-card',
  imports: [MatCardModule, MatIconModule, NaPipe],
  templateUrl: './raw-metar-card.html',
  styleUrl: './raw-metar-card.css',
})
export class RawMetarCard {
  readonly rawMetar = input.required<string | null>();
}
