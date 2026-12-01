import { TestBed } from '@angular/core/testing';
import { WindComponents } from '../../../../../../core/models/airport-weather.model';
import { WindComponentsCard } from './wind-components-card';

describe('WindComponentsCard', () => {
  async function render(windComponents: WindComponents | null): Promise<string[]> {
    const fixture = TestBed.createComponent(WindComponentsCard);
    fixture.componentRef.setInput('windComponents', windComponents);
    fixture.componentRef.setInput('runwayHeadingDegrees', 220);
    await fixture.whenStable();
    const lines = (fixture.nativeElement as HTMLElement).querySelectorAll('dd');
    return Array.from(lines).map((line) => line.textContent?.trim() ?? '');
  }

  const components = (headwindKnots: number | null, crosswindKnots: number | null) => ({
    headwindKnots,
    crosswindKnots,
  });

  it.each([
    [12.3, 5.4, ['12 kt Headwind', '5 kt from Right']],
    [-8.6, -5.6, ['9 kt Tailwind', '6 kt from Left']],
    [0.4, -0.4, ['0 kt', '0 kt']],
  ])('describes %f headwind and %f crosswind', async (headwind, crosswind, expected) => {
    expect(await render(components(headwind, crosswind))).toEqual(expected);
  });

  it('shows N/A for missing components', async () => {
    expect(await render(components(null, null))).toEqual(['N/A', 'N/A']);
    expect(await render(null)).toEqual(['N/A', 'N/A']);
  });

  it('labels each value and states the runway heading', async () => {
    const fixture = TestBed.createComponent(WindComponentsCard);
    fixture.componentRef.setInput('windComponents', components(1, 1));
    fixture.componentRef.setInput('runwayHeadingDegrees', 220);
    await fixture.whenStable();
    const text = fixture.nativeElement.textContent;

    expect(text).toContain('Headwind / tailwind');
    expect(text).toContain('Crosswind');
    expect(text).toContain('Runway heading 220°');
  });
});
