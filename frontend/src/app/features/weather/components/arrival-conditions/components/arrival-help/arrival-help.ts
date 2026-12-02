import { ConnectedPosition, OverlayModule } from '@angular/cdk/overlay';
import { Component, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  CROSSWIND_LIMIT_KNOTS,
  HEADWIND_LIMIT_KNOTS,
  TAILWIND_LIMIT_KNOTS,
} from '../../../../../../core/wind/arrival-wind';

/** A help button that explains in a popover how the arrival conditions are worked out. */
@Component({
  selector: 'app-arrival-help',
  imports: [OverlayModule, MatButtonModule, MatIconModule],
  templateUrl: './arrival-help.html',
  styleUrl: './arrival-help.css',
})
export class ArrivalHelp {
  readonly runwayHeadingDegrees = input.required<number>();

  protected readonly open = signal(false);
  protected readonly limits = {
    tailwind: TAILWIND_LIMIT_KNOTS,
    crosswind: CROSSWIND_LIMIT_KNOTS,
    headwind: HEADWIND_LIMIT_KNOTS,
  };

  // Above the button, as the panel sits along the bottom of the window, or below it when there is no room.
  protected readonly positions: ConnectedPosition[] = [
    { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -8 },
    { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 8 },
  ];

  protected toggle(): void {
    this.open.update((open) => !open);
  }

  protected close(event: Event, button: HTMLElement): void {
    // A click on the button itself is a toggle, which would otherwise close the popover and open it again.
    if (!(event.target instanceof Node && button.contains(event.target))) {
      this.open.set(false);
    }
  }
}
