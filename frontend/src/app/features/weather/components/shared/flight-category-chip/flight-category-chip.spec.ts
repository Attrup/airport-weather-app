import { TestBed } from '@angular/core/testing';
import { FlightCategory } from '../../../../../core/models/airport-weather.model';
import { FlightCategoryChip } from './flight-category-chip';

describe('FlightCategoryChip', () => {
  async function render(category: FlightCategory | null): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(FlightCategoryChip);
    fixture.componentRef.setInput('category', category);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it.each([
    ['Go', 'Go', 'check_circle', 'go'],
    ['Maybe', 'Maybe', 'error', 'maybe'],
    ['NoGo', 'No-Go', 'warning', 'no-go'],
  ] as const)(
    'shows %s as "%s" with the %s icon in the %s colour',
    async (category, label, icon, color) => {
      const chip = (await render(category)).querySelector('.chip')!;

      expect(chip.textContent).toContain(label);
      expect(chip.querySelector('mat-icon')?.textContent).toBe(icon);
      expect(chip.classList).toContain(color);
    },
  );

  it('shows nothing when the category is not known', async () => {
    expect((await render(null)).querySelector('.chip')).toBeNull();
  });
});
