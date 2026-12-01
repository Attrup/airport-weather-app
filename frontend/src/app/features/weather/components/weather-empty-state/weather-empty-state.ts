import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-weather-empty-state',
  imports: [MatIconModule],
  templateUrl: './weather-empty-state.html',
  styleUrl: './weather-empty-state.css',
})
export class WeatherEmptyState {}
