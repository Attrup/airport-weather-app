export type WeatherErrorType =
  | 'invalid-icao'
  | 'airport-not-found'
  | 'no-weather-available'
  | 'service-unavailable'
  | 'unexpected';

export class WeatherError extends Error {
  constructor(readonly type: WeatherErrorType) {
    super(type);
    this.name = 'WeatherError';
  }
}
