import { TestBed } from '@angular/core/testing';
import { CloudLayer } from '../../../../../core/models/airport-weather.model';
import { CloudLayersList } from './cloud-layers-list';

describe('CloudLayersList', () => {
  async function render(layers: CloudLayer[] | null): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(CloudLayersList);
    fixture.componentRef.setInput('layers', layers);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('lists every layer, however many there are', async () => {
    const layers: CloudLayer[] = Array.from({ length: 30 }, (_, i) => ({
      coverage: 'Scattered',
      altitudeFeet: 1000 + i * 100,
      isCeiling: false,
    }));

    const element = await render(layers);

    expect(element.querySelectorAll('mat-list-item')).toHaveLength(30);
  });

  it('marks the ceiling and shows the altitude', async () => {
    const element = await render([{ coverage: 'Broken', altitudeFeet: 4700, isCeiling: true }]);

    expect(element.textContent).toContain('Broken');
    expect(element.textContent).toContain('4,700 ft');
    expect(element.textContent).toContain('Ceiling');
  });

  it('shows N/A when the layers are missing and says so when there are none', async () => {
    expect((await render(null)).textContent).toContain('N/A');
    expect((await render([])).textContent).toContain('No cloud layers reported.');
  });
});
