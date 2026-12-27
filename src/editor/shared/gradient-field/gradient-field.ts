import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { GRADIENT_MAX_STOPS, GradientStop, gradientAt, gradientCss, gradientStops, gradientValues } from './gradient';
import { colorToHex, hexToColor } from '../color-hex';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.shared.gradient_field');

/** Edits a gradient: its stops' places and colours, with the ramp shown above. */
@Component({
  selector: 'editor-gradient-field',
  templateUrl: './gradient-field.html',
  styleUrl: './gradient-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GradientField {
  protected readonly tr = tr;
  readonly values = input.required<readonly number[]>();
  /** Shown in steps instead of blended. */
  readonly steps = input(false);
  readonly changed = output<number[]>();

  protected readonly stops = computed(() => gradientStops(this.values()));
  protected readonly css = computed(() => gradientCss(this.stops(), this.steps()));
  protected readonly full = computed(() => this.stops().length >= GRADIENT_MAX_STOPS);

  protected hex(stop: GradientStop): string {
    return colorToHex(stop.color);
  }

  protected setAt(index: number, raw: string): void {
    const at = Number(raw);
    if (!Number.isFinite(at)) return;
    this.update(index, (s) => ({ ...s, at }));
  }

  protected setHex(index: number, hex: string): void {
    this.update(index, (s) => ({ ...s, color: hexToColor(hex, s.color[3]) as GradientStop['color'] }));
  }

  protected setAlpha(index: number, raw: string): void {
    const a = Number(raw);
    if (!Number.isFinite(a)) return;
    this.update(index, (s) => ({ ...s, color: [s.color[0], s.color[1], s.color[2], a] }));
  }

  /** A new stop in the widest gap, with the colour the ramp has there. */
  protected add(): void {
    const stops = this.stops();
    if (stops.length >= GRADIENT_MAX_STOPS) return;
    let at = 0.5, widest = -1;
    for (let i = 1; i < stops.length; i++) {
      const gap = stops[i]!.at - stops[i - 1]!.at;
      if (gap > widest) { widest = gap; at = (stops[i]!.at + stops[i - 1]!.at) / 2; }
    }
    if (stops.length === 1) at = stops[0]!.at < 0.5 ? 1 : 0;
    this.changed.emit(gradientValues([...stops, { at, color: gradientAt(stops, at, this.steps()) }]));
  }

  protected remove(index: number): void {
    const stops = this.stops();
    if (stops.length <= 1) return;
    this.changed.emit(gradientValues(stops.filter((_, i) => i !== index)));
  }

  private update(index: number, change: (stop: GradientStop) => GradientStop): void {
    this.changed.emit(gradientValues(this.stops().map((s, i) => (i === index ? change(s) : s))));
  }
}
