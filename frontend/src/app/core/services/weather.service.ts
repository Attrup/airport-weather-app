import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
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

  getAirportWeather(icao: string): Observable<AirportWeather> {
    return this.http
      .get<AirportWeather>(`/api/weather/airport/${encodeURIComponent(icao)}`)
      .pipe(catchError((error: unknown) => throwError(() => toWeatherError(error))));
  }
}

function toWeatherError(error: unknown): WeatherError {
  if (!(error instanceof HttpErrorResponse)) {
    return new WeatherError('unexpected');
  }

  return new WeatherError(errorTypesByCode[error.error?.code] ?? 'unexpected');
}
