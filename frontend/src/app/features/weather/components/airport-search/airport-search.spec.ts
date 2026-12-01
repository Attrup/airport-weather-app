import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AirportSearch } from './airport-search';

describe('AirportSearch', () => {
  let fixture: ComponentFixture<AirportSearch>;
  let searched: string[];

  beforeEach(async () => {
    fixture = TestBed.createComponent(AirportSearch);
    searched = [];
    // jsdom only submits forms that are attached to the document.
    document.body.appendChild(fixture.nativeElement);
    fixture.componentInstance.search.subscribe((icao) => searched.push(icao));
    await fixture.whenStable();
  });

  async function type(value: string): Promise<void> {
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
  }

  const searchButton = () => fixture.nativeElement.querySelector('button') as HTMLButtonElement;

  it.each(['', 'EKC', 'EKCHH', 'EK1H', 'ÆKCH', 'E KC'])(
    'does not allow searching for "%s"',
    async (value) => {
      await type(value);

      expect(searchButton().disabled).toBe(true);
    },
  );

  it.each([
    ['ekch', 'ekch'],
    ['  EKCH ', 'EKCH'],
  ])('searches for "%s" using the trimmed code', async (value, expected) => {
    await type(value);
    searchButton().click();

    expect(searched).toEqual([expected]);
  });

  it('does not search while a search is in progress', async () => {
    fixture.componentRef.setInput('loading', true);
    await type('EKCH');
    searchButton().click();

    expect(searchButton().disabled).toBe(true);
    expect(searched).toEqual([]);
  });

  it('shows the airport it is told about, and clears when there is none', async () => {
    const input = () => fixture.nativeElement.querySelector('input') as HTMLInputElement;

    fixture.componentRef.setInput('currentIcao', 'EKCH');
    await fixture.whenStable();
    expect(input().value).toBe('EKCH');

    fixture.componentRef.setInput('currentIcao', undefined);
    await fixture.whenStable();
    expect(input().value).toBe('');
  });
});
