import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { WeatherErrorType } from '../../../../core/models/weather-error.model';

@Component({
  selector: 'app-weather-error-state',
  imports: [MatIconModule],
  templateUrl: './weather-error-state.html',
  styleUrl: './weather-error-state.css',
})
export class WeatherErrorState {
  readonly type = input.required<WeatherErrorType>();
  readonly icao = input('');

  protected readonly content = computed(() => {
    const icao = this.icao().trim().toUpperCase();

    switch (this.type()) {
      case 'invalid-icao':
        return {
          icon: 'error',
          title: 'Invalid ICAO code',
          message:
            'ICAO codes consist of exactly four letters. Please check the code and try again.',
        };
      case 'airport-not-found':
        return {
          icon: 'location_off',
          title: 'Airport not found',
          message: `No airport matches the code "${icao}". Please check the code and try again.`,
        };
      case 'no-weather-available':
        return {
          icon: 'cloud_off',
          title: 'No weather report available',
          message: `No current METAR report is available for "${icao}". Please try again later.`,
        };
      case 'service-unavailable':
        return {
          icon: 'sync_problem',
          title: 'Weather service unavailable',
          message:
            'The weather data provider is currently unreachable. Please try again in a few minutes.',
        };
      default:
        return {
          icon: 'warning',
          title: 'Unable to retrieve weather',
          message: 'An unexpected error occurred. Please try again.',
        };
    }
  });
}
