import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { WeatherError, WeatherErrorType } from '../../../core/models/weather-error.model';
import { WeatherService } from '../../../core/services/weather.service';
import { AirportSearch } from '../components/airport-search/airport-search';
import { ArrivalConditions } from '../components/arrival-conditions/arrival-conditions';
import { MetarDisplay } from '../components/metar-display/metar-display';
import { TafDisplay } from '../components/taf-display/taf-display';
import { WeatherEmptyState } from '../components/weather-empty-state/weather-empty-state';
import { WeatherErrorState } from '../components/weather-error-state/weather-error-state';

type WeatherView = 'report' | 'metar' | 'taf';

@Component({
  selector: 'app-weather-page',
  imports: [
    NgTemplateOutlet,
    RouterLink,
    MatProgressBarModule,
    MatTabsModule,
    MatTooltipModule,
    AirportSearch,
    WeatherEmptyState,
    WeatherErrorState,
    MetarDisplay,
    TafDisplay,
    ArrivalConditions,
  ],
  templateUrl: './weather-page.html',
  styleUrl: './weather-page.css',
})
export class WeatherPage {
  private readonly weatherService = inject(WeatherService);
  private readonly router = inject(Router);

  /** The airport in the URL, if there is one. */
  readonly icao = input<string>();

  /** The view in the URL: the weather report with both, or only the METAR or the TAF. */
  readonly view = input<string>();

  protected readonly activeView = computed<WeatherView>(() => {
    const view = this.view();
    return view === 'metar' || view === 'taf' ? view : 'report';
  });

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

  /** The weather to show, once it has been loaded without failing. */
  protected readonly report = computed(() =>
    this.weather.isLoading() || this.errorType() ? undefined : this.weather.value(),
  );

  // The arrival conditions are worked out from the forecast, so it is for the views that show one.
  protected readonly showArrivalConditions = computed(
    () => !!this.report()?.taf && this.activeView() !== 'metar',
  );

  protected search(icao: string): void {
    const airport = icao.toUpperCase();

    if (airport === this.icao()?.toUpperCase()) {
      // The URL would not change, so ask for the weather again.
      this.weather.reload();
    } else {
      // Stay on the view that is open, for example to look at one forecast after another.
      const view = this.activeView() === 'report' ? [] : [this.activeView()];
      void this.router.navigate(['/', airport, ...view]);
    }
  }
}
