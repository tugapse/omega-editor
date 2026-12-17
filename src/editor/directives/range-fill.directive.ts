import { AfterViewChecked, Directive, ElementRef, inject } from '@angular/core';

/**
 * Keeps `--slider-pos` on a native range input in step with its value, so the
 * shared inspector slider style can fill the track up to the thumb (WebKit has
 * no native progress pseudo-element).
 */
@Directive({
  selector: 'input[type=range]',
  host: { '(input)': 'update()' },
})
/**
 * @description Directive applied to native range input elements to dynamically set a CSS custom property
 * (--slider-pos) based on the input's current value, min, and max. This allows custom styling
 * (like filling the track) in environments where native progress pseudo-elements are unavailable.
 * @implements {AfterViewChecked}
 */
export class RangeFillDirective implements AfterViewChecked {
  private readonly input = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private last = '';

  /**
   * Called after the view has been checked. This ensures the update runs even if the value changes
   * outside of standard Angular change detection cycles that might trigger the host binding.
   */
  ngAfterViewChecked(): void {
    this.update();
  }

  /**
   * Updates the CSS custom property `--slider-pos` on the host element.
   * It calculates the percentage position and only updates the style if the position has changed
   * since the last check to prevent unnecessary DOM manipulation.
   */
  update(): void {
    const pos = `${RangeFillDirective.percent(this.input.value, this.input.min, this.input.max)}%`;
    if (pos === this.last) return;
    this.last = pos;
    this.input.style.setProperty('--slider-pos', pos);
  }

  /**
   * Calculates the percentage position of a given value relative to a minimum and maximum range.
   *
   * @param {string} value The current value of the range input (as a string).
   * @param {string} min The minimum value of the range (as a string). Defaults to 0 if empty.
   * @param {string} max The maximum value of the range (as a string). Defaults to 100 if empty.
   * @returns {number} The calculated position as a percentage (0-100), or 0 if inputs are invalid.
   */
  static percent(value: string, min: string, max: string): number {
    const lo = min === '' ? 0 : Number(min);
    const hi = max === '' ? 100 : Number(max);
    const v = Number(value);
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || !Number.isFinite(v) || hi <= lo) return 0;
    return Math.min(100, Math.max(0, ((v - lo) / (hi - lo)) * 100));
  }
}

