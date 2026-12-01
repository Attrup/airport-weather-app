import { Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

// Four ASCII letters; surrounding whitespace is tolerated and trimmed before searching.
const icaoPattern = /^\s*[A-Za-z]{4}\s*$/;

@Component({
  selector: 'app-airport-search',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './airport-search.html',
  styleUrl: './airport-search.css',
})
export class AirportSearch {
  /** The airport that is being shown, so that the field shows it after a link or a reload. */
  readonly currentIcao = input<string>();
  readonly loading = input(false);
  readonly search = output<string>();

  protected readonly icao = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(icaoPattern)],
  });
  protected readonly form = new FormGroup({ icao: this.icao });

  constructor() {
    effect(() => this.icao.setValue(this.currentIcao() ?? ''));
  }

  protected submit(): void {
    if (this.icao.invalid || this.loading()) {
      return;
    }
    this.search.emit(this.icao.value.trim());
  }
}
