import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { CloudCoverage, CloudLayer } from '../../../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../../../core/pipes/na.pipe';

const coverageLabels: Record<CloudCoverage, string> = {
  Unknown: 'Unknown',
  SkyClear: 'Sky clear',
  Clear: 'Clear',
  NoSignificantClouds: 'No significant clouds',
  NoCloudDetected: 'No cloud detected',
  Few: 'Few',
  Scattered: 'Scattered',
  Broken: 'Broken',
  Overcast: 'Overcast',
  VerticalVisibility: 'Vertical visibility',
  Cavok: 'CAVOK',
};

@Component({
  selector: 'app-cloud-layers-card',
  imports: [MatCardModule, MatIconModule, MatListModule, DecimalPipe, NaPipe],
  templateUrl: './cloud-layers-card.html',
  styleUrl: './cloud-layers-card.css',
})
export class CloudLayersCard {
  readonly layers = input.required<CloudLayer[] | null>();

  protected coverageLabel(layer: CloudLayer): string | null {
    return layer.coverage ? coverageLabels[layer.coverage] : null;
  }
}
