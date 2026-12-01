import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { CloudCoverage, CloudLayer } from '../../../../../core/models/airport-weather.model';
import { NaPipe } from '../../../../../core/pipes/na.pipe';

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
  selector: 'app-cloud-layers-list',
  imports: [MatListModule, DecimalPipe, NaPipe],
  templateUrl: './cloud-layers-list.html',
  styleUrl: './cloud-layers-list.css',
})
export class CloudLayersList {
  readonly layers = input.required<CloudLayer[] | null>();

  protected coverageLabel(layer: CloudLayer): string | null {
    return layer.coverage ? coverageLabels[layer.coverage] : null;
  }
}
