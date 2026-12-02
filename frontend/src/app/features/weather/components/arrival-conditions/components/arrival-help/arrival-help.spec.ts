import { OverlayContainer } from '@angular/cdk/overlay';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ArrivalHelp } from './arrival-help';

describe('ArrivalHelp', () => {
  let fixture: ComponentFixture<ArrivalHelp>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ArrivalHelp);
    fixture.componentRef.setInput('runwayHeadingDegrees', 220);
    await fixture.whenStable();
  });

  const button = () => (fixture.nativeElement as HTMLElement).querySelector('button')!;
  const popover = () => TestBed.inject(OverlayContainer).getContainerElement().textContent ?? '';

  async function press(key: string): Promise<void> {
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    await fixture.whenStable();
  }

  async function toggle(): Promise<void> {
    button().click();
    await fixture.whenStable();
  }

  it('explains how the arrival conditions are worked out when the button is pressed', async () => {
    expect(popover()).toBe('');

    await toggle();

    expect(button().getAttribute('aria-expanded')).toBe('true');
    expect(popover()).toContain('in UTC');
    expect(popover()).toContain('runway heading of 220°');
    expect(popover()).toContain(
      'a tailwind above 0 kt, a crosswind above 15 kt or a headwind above 50 kt',
    );
  });

  it('closes when the button is pressed again, and when escape is pressed', async () => {
    await toggle();
    await toggle();
    expect(popover()).toBe('');

    await toggle();
    await press('Escape');
    expect(popover()).toBe('');
    expect(button().getAttribute('aria-expanded')).toBe('false');
  });

  it('closes when something else is clicked', async () => {
    await toggle();

    document.body.click();
    await fixture.whenStable();

    expect(popover()).toBe('');
  });
});
