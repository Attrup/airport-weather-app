import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Taf } from '../../../../../../core/models/airport-weather.model';
import { ArrivalTimeForm } from './arrival-time-form';

describe('ArrivalTimeForm', () => {
  const taf: Taf = {
    station: 'ekch',
    issuedAt: null,
    validFrom: '2026-12-01T18:00:00+00:00',
    validTo: '2026-12-02T06:00:00+00:00',
    rawTaf: null,
    periods: [],
    variations: [],
  };

  let fixture: ComponentFixture<ArrivalTimeForm>;
  let arrivalTimes: Date[];

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-01T17:40:00Z'));

    fixture = TestBed.createComponent(ArrivalTimeForm);
    fixture.componentRef.setInput('taf', taf);
    arrivalTimes = [];
    fixture.componentInstance.arrivalTime.subscribe((time) => arrivalTimes.push(time));
    await fixture.whenStable();
  });
  afterEach(() => vi.useRealTimers());

  async function submit(time: string): Promise<string> {
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector('input')!;
    input.value = time;
    input.dispatchEvent(new Event('input'));
    element.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
    return element.textContent ?? '';
  }

  it('gives the moment of the arrival within the forecast when a time is submitted', async () => {
    await submit('20:00');
    await submit('03:30'); // the next day, as the forecast is valid until 06:00 then

    expect(arrivalTimes).toEqual([
      new Date('2026-12-01T20:00:00Z'),
      new Date('2026-12-02T03:30:00Z'),
    ]);
  });

  it('asks for a time instead of giving one when there is none', async () => {
    expect(await submit('')).toContain('Enter an arrival time.');
    expect(arrivalTimes).toEqual([]);
  });

  it('explains when the time is not within the forecast', async () => {
    expect(await submit('09:00')).toContain(
      'Enter a time within the forecast: 1 Dec, 18:00 – 2 Dec, 06:00 UTC',
    );
    expect(arrivalTimes).toEqual([]);
  });
});
