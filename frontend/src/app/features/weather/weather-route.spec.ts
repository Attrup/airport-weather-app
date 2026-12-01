import { UrlSegment } from '@angular/router';
import { weatherRouteMatcher } from './weather-route';

describe('weatherRouteMatcher', () => {
  const match = (...paths: string[]) =>
    weatherRouteMatcher(
      paths.map((path) => new UrlSegment(path, {})),
      undefined!,
      undefined!,
    );

  it('matches the URL without an airport', () => {
    expect(match()?.consumed).toEqual([]);
    expect(match()?.posParams).toEqual({});
  });

  it('matches the URL with an airport and passes the airport on', () => {
    const result = match('EKCH');

    expect(result?.consumed).toHaveLength(1);
    expect(result?.posParams?.['icao'].path).toBe('EKCH');
  });

  it('matches the URL with an airport and a view, and passes both on', () => {
    const result = match('EKCH', 'metar');

    expect(result?.consumed).toHaveLength(2);
    expect(result?.posParams?.['icao'].path).toBe('EKCH');
    expect(result?.posParams?.['view'].path).toBe('metar');
  });

  it('does not match a longer URL', () => {
    expect(match('EKCH', 'metar', 'more')).toBeNull();
  });
});
