import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AxisFlags } from 'omega-game-engine';

/** A row with a label and a checkbox for each of the X, Y and Z axes. */
@Component({
  selector: 'editor-axis-checks',
  template: `
    <span>{{ label() }}</span>
    <div class="axes" role="group" [attr.aria-label]="label()">
      @for (axis of axes; track axis) {
        <label><input type="checkbox" [checked]="value()[$index]" (change)="toggle($index)" />{{ axis }}</label>
      }
    </div>
  `,
  styleUrl: './axis-checks.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AxisChecks {
  readonly label = input.required<string>();
  readonly value = input.required<AxisFlags>();
  /** The new axes, when one is ticked or cleared. */
  readonly valueChange = output<AxisFlags>();

  protected readonly axes = ['X', 'Y', 'Z'];

  protected toggle(axis: number): void {
    const next: AxisFlags = [...this.value()];
    next[axis] = !next[axis];
    this.valueChange.emit(next);
  }
}
