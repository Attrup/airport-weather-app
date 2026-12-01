import { Component, input } from '@angular/core';
import { AirportWeather } from '../../../../core/models/airport-weather.model';
import { CloudLayersCard } from './components/cloud-layers-card/cloud-layers-card';
import { PressureCard } from './components/pressure-card/pressure-card';
import { TemperatureCard } from './components/temperature-card/temperature-card';
import { VisibilityCard } from './components/visibility-card/visibility-card';
import { WindCard } from './components/wind-card/wind-card';

@Component({
  selector: 'app-weather-display',
  imports: [TemperatureCard, PressureCard, VisibilityCard, WindCard, CloudLayersCard],
  templateUrl: './weather-display.html',
  styleUrl: './weather-display.css',
})
export class WeatherDisplay {
  readonly weather = input.required<AirportWeather>();
}
