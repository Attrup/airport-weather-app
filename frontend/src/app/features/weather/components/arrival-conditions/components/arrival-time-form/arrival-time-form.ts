import { Component, computed, input, output } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Taf } from '../../../../../../core/models/airport-weather.model';
import { timeRange } from '../../../../../../core/taf/taf-format';
import { resolveArrivalTime } from '../../../../../../core/wind/arrival-wind';

/**
 * A field for the time of arrival in UTC. It only accepts a time that falls within the forecast, and tells the
 * moment of the arrival to whoever is listening when it is submitted, with the check button or by pressing enter.
 */
@Component({
  selector: 'app-arrival-time-form',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './arrival-time-form.html',
  styleUrl: './arrival-time-form.css',
})
export class ArrivalTimeForm {
  readonly taf = input.required<Taf>();
  readonly arrivalTime = output<Date>();

  protected readonly time = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, (control) => this.validateArrivalTime(control)],
  });
  protected readonly form = new FormGroup({ time: this.time });
  protected readonly validity = computed(() => timeRange(this.taf().validFrom, this.taf().validTo));

  protected submit(): void {
    // The time that is allowed depends on the current time, so check it again now.
    this.time.updateValueAndValidity();
    if (this.time.invalid) {
      this.time.markAsTouched();
      return;
    }

    const result = resolveArrivalTime(this.time.value, this.taf(), new Date());
    if ('time' in result) {
      this.arrivalTime.emit(result.time);
    }
  }

  private validateArrivalTime(control: AbstractControl<string>): ValidationErrors | null {
    if (!control.value) {
      return null; // the required validator reports an empty field
    }

    const result = resolveArrivalTime(control.value, this.taf(), new Date());
    return 'error' in result ? { arrival: result.error } : null;
  }
}
