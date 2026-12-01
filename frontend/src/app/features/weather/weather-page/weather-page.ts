import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router } from '@angular/router';
import { WeatherError, WeatherErrorType } from '../../../core/models/weather-error.model';
import { WeatherService } from '../../../core/services/weather.service';
import { AirportSearch } from '../components/airport-search/airport-search';
import { MetarDisplay } from '../components/metar-display/metar-display';
import { TafDisplay } from '../components/taf-display/taf-display';
import { WeatherEmptyState } from '../components/weather-empty-state/weather-empty-state';
import { WeatherErrorState } from '../components/weather-error-state/weather-error-state';

@Component({
  selector: 'app-weather-page',
  imports: [
    MatProgressBarModule,
    AirportSearch,
    WeatherEmptyState,
    WeatherErrorState,
    MetarDisplay,
    TafDisplay,
  ],
  templateUrl: './weather-page.html',
  styleUrl: './weather-page.css',
})
export class WeatherPage {
  private readonly weatherService = inject(WeatherService);
  private readonly router = inject(Router);

  /** The airport in the URL, if there is one. */
  readonly icao = input<string>();

  protected readonly weather = rxResource({
    params: () => this.icao(),
    stream: ({ params }) => this.weatherService.getAirportWeather(params),
  });

  protected readonly errorType = computed<WeatherErrorType | undefined>(() => {
    switch (this.weather.status()) {
      case 'error': {
        const error = this.weather.error();
        return error instanceof WeatherError ? error.type : 'unexpected';
      }
      case 'resolved': {
        // The service answers with an empty report when the airport has no weather data at all.
        const report = this.weather.value();
        return report && !report.metar && !report.taf ? 'no-weather-available' : undefined;
      }
      default:
        return undefined;
    }
  });

  protected search(icao: string): void {
    const airport = icao.toUpperCase();

    if (airport === this.icao()?.toUpperCase()) {
      // The URL would not change, so ask for the weather again.
      this.weather.reload();
    } else {
      void this.router.navigate(['/', airport]);
    }
  }
}
