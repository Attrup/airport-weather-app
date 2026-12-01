import { Routes } from '@angular/router';
import { WeatherPage } from './features/weather/weather-page/weather-page';
import { weatherRouteMatcher } from './features/weather/weather-route';

export const routes: Routes = [
  { matcher: weatherRouteMatcher, component: WeatherPage },
  { path: '**', redirectTo: '' },
];
