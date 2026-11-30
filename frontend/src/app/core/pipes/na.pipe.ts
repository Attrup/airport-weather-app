import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'na' })
export class NaPipe implements PipeTransform {
  /** Shows "N/A" for missing values, otherwise the value followed by the optional unit. */
  transform(value: string | number | null | undefined, unit = ''): string {
    return value === null || value === undefined ? 'N/A' : `${value}${unit}`;
  }
}
