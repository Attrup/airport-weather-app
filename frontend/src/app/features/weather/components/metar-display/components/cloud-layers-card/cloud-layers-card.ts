import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { CloudLayer } from '../../../../../../core/models/airport-weather.model';
import { CloudLayersList } from '../../../shared/cloud-layers-list/cloud-layers-list';

@Component({
  selector: 'app-cloud-layers-card',
  imports: [MatCardModule, MatIconModule, CloudLayersList],
  templateUrl: './cloud-layers-card.html',
  styleUrl: '../../../shared/card-icon.css',
})
export class CloudLayersCard {
  readonly layers = input.required<CloudLayer[] | null>();
}
