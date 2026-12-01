import { Component } from '@angular/core';
import { AirportSearch } from '../components/airport-search/airport-search';
import { WeatherEmptyState } from '../components/weather-empty-state/weather-empty-state';

@Component({
  selector: 'app-weather-page',
  imports: [AirportSearch, WeatherEmptyState],
  templateUrl: './weather-page.html',
  styleUrl: './weather-page.css',
})
export class WeatherPage {}
