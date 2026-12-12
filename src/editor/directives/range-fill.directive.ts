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
export class RangeFillDirective implements AfterViewChecked {
  private readonly input = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private last = '';

  ngAfterViewChecked(): void {
    this.update();
  }

  update(): void {
    const pos = `${rangeFillPercent(this.input.value, this.input.min, this.input.max)}%`;
    if (pos === this.last) return;
    this.last = pos;
    this.input.style.setProperty('--slider-pos', pos);
  }
}

/** Where `value` sits between `min` and `max`, in percent (0–100). Defaults follow the HTML range input. */
export function rangeFillPercent(value: string, min: string, max: string): number {
  const lo = min === '' ? 0 : Number(min);
  const hi = max === '' ? 100 : Number(max);
  const v = Number(value);
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || !Number.isFinite(v) || hi <= lo) return 0;
  return Math.min(100, Math.max(0, ((v - lo) / (hi - lo)) * 100));
}
