import { UrlMatcher } from '@angular/router';

/**
 * Matches the weather page for the URLs `/` and `/EKCH`, and passes the airport on as the `icao` parameter.
 * Using one matcher for all of them means one route, so the page is reused when only the airport changes.
 */
export const weatherRouteMatcher: UrlMatcher = (segments) => {
  if (segments.length === 0) {
    return { consumed: [] };
  }
  if (segments.length === 1) {
    return { consumed: segments, posParams: { icao: segments[0] } };
  }
  return null;
};
