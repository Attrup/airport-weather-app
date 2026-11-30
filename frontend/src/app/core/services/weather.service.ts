import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { AirportWeather } from '../models/airport-weather.model';
import { WeatherError, WeatherErrorType } from '../models/weather-error.model';

const errorTypesByCode: Record<string, WeatherErrorType> = {
  'invalid-icao': 'invalid-icao',
  'airport-not-found': 'airport-not-found',
  'weather-service-unavailable': 'service-unavailable',
};

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private readonly http = inject(HttpClient);

  /** Emits the airport's weather, or `null` when the airport has no weather report. */
  getAirportWeather(icao: string): Observable<AirportWeather | null> {
    return this.http
      .get<AirportWeather>(`/api/weather/airport/${encodeURIComponent(icao)}`, {
        observe: 'response',
      })
      .pipe(
        map((response) => (response.status === 204 ? null : response.body)),
        catchError((error: unknown) => throwError(() => toWeatherError(error))),
      );
  }
}

function toWeatherError(error: unknown): WeatherError {
  if (!(error instanceof HttpErrorResponse)) {
    return new WeatherError('unexpected');
  }

  const type = errorTypesByCode[error.error?.code];
  if (type) {
    return new WeatherError(type);
  }

  // Requests rejected by framework validation carry no code.
  return new WeatherError(error.status === 400 ? 'invalid-icao' : 'unexpected');
}
