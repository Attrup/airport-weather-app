import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { NaPipe } from '../../../../../core/pipes/na.pipe';

@Component({
  selector: 'app-raw-text-card',
  imports: [MatCardModule, MatIconModule, NaPipe],
  templateUrl: './raw-text-card.html',
  styleUrls: ['../card-icon.css', './raw-text-card.css'],
})
export class RawTextCard {
  readonly title = input.required<string>();
  readonly text = input.required<string | null>();
}
