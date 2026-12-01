import { TestBed } from '@angular/core/testing';
import { WeatherPage } from './weather-page';

describe('WeatherPage', () => {
  it('shows the search and the empty state initially', async () => {
    const fixture = TestBed.createComponent(WeatherPage);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('app-airport-search')).not.toBeNull();
    expect(page.querySelector('app-weather-empty-state')).not.toBeNull();
  });
});
