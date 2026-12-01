import { UrlMatchResult, UrlMatcher, UrlSegment } from '@angular/router';

/**
 * Matches the weather page for the URLs `/`, `/EKCH` and `/EKCH/metar`, and passes the airport on as the `icao`
 * parameter and the view as the `view` parameter. Using one matcher for all of them means one route, so the page
 * is reused, and does not fetch again, when only the view changes.
 */
export const weatherRouteMatcher: UrlMatcher = (segments: UrlSegment[]): UrlMatchResult | null => {
  if (segments.length > 2) {
    return null;
  }

  const [icao, view] = segments;
  const posParams: Record<string, UrlSegment> = {};
  if (icao) {
    posParams['icao'] = icao;
  }
  if (view) {
    posParams['view'] = view;
  }
  return { consumed: segments, posParams };
};
