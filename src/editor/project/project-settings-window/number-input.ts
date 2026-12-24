import { SettingLimits } from 'src/runtime/setting-values';

/** Reads what was typed in a number field. */
export class NumberInput {
  /**
   * The number, within its limits, also written back to the field; the current one when what was typed is not a number.
   * @param event The field's change event.
   */
  static read(event: Event, current: number, [min, max]: SettingLimits): number {
    const input = event.target as HTMLInputElement;
    const typed = input.valueAsNumber;
    const value = Number.isFinite(typed) ? Math.min(Math.max(typed, min), max) : current;
    input.value = String(value);
    return value;
  }
}
