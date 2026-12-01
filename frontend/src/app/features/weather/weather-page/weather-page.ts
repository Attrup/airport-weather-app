import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { WeatherError, WeatherErrorType } from '../../../core/models/weather-error.model';
import { WeatherService } from '../../../core/services/weather.service';
import { AirportSearch } from '../components/airport-search/airport-search';
import { WeatherDisplay } from '../components/weather-display/weather-display';
import { WeatherEmptyState } from '../components/weather-empty-state/weather-empty-state';
import { WeatherErrorState } from '../components/weather-error-state/weather-error-state';

@Component({
  selector: 'app-weather-page',
  imports: [
    MatProgressBarModule,
    AirportSearch,
    WeatherEmptyState,
    WeatherErrorState,
    WeatherDisplay,
  ],
  templateUrl: './weather-page.html',
  styleUrl: './weather-page.css',
})
export class WeatherPage {
  private readonly weatherService = inject(WeatherService);

  // An object, so that searching for the same code again counts as a new search.
  protected readonly query = signal<{ icao: string } | undefined>(undefined);

  protected readonly weather = rxResource({
    params: () => this.query(),
    stream: ({ params }) => this.weatherService.getAirportWeather(params.icao),
  });

  protected readonly errorType = computed<WeatherErrorType | undefined>(() => {
    switch (this.weather.status()) {
      case 'error': {
        const error = this.weather.error();
        return error instanceof WeatherError ? error.type : 'unexpected';
      }
      case 'resolved':
        // The service emits null when the airport has no weather report.
        return this.weather.value() === null ? 'no-weather-available' : undefined;
      default:
        return undefined;
    }
  });

  protected search(icao: string): void {
    this.query.set({ icao });
  }
}
