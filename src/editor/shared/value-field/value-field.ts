import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ParticleCurvePoint, ParticleValue, ParticleValueMode } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { CurveEditor } from '../curve-editor/curve-editor';

const tr = scoped('editor.shared.value_field');

/** Edits a number that is always the same, by chance between two, or along one or two curves. */
@Component({
  selector: 'editor-value-field',
  imports: [CurveEditor],
  templateUrl: './value-field.html',
  styleUrl: './value-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ValueField {
  protected readonly tr = tr;
  protected readonly modes = [
    { value: ParticleValueMode.Constant, label: 'option.constant' },
    { value: ParticleValueMode.Range, label: 'option.range' },
    { value: ParticleValueMode.Curve, label: 'option.curve' },
    { value: ParticleValueMode.CurveRange, label: 'option.curve_range' },
  ];
  readonly value = input.required<ParticleValue>();
  readonly label = input('');
  readonly unit = input('');
  readonly step = input(0.1);
  /** The least that can be typed; none by default. */
  readonly min = input<number | undefined>(undefined);
  /** A new value: the one given is not touched. */
  readonly changed = output<ParticleValue>();

  protected readonly isRange = computed(() => this.value().mode === ParticleValueMode.Range);
  protected readonly isCurve = computed(() => this.value().mode >= ParticleValueMode.Curve);
  protected readonly hasTwoCurves = computed(() => this.value().mode === ParticleValueMode.CurveRange);

  protected setMode(typed: string): void {
    this.change({ mode: Number(typed) as ParticleValueMode });
  }

  protected setNumber(key: 'value' | 'min', input: HTMLInputElement): void {
    const typed = input.value.trim() === '' ? NaN : Number(input.value);
    if (Number.isFinite(typed)) this.change({ [key]: Math.max(typed, this.min() ?? -Infinity) });
    else input.value = this.shown(key);
  }

  protected setCurve(key: 'curve' | 'curveMin', points: ParticleCurvePoint[]): void {
    this.change({ [key]: points });
  }

  /** Without the digits a float adds. */
  protected shown(key: 'value' | 'min'): string {
    return String(Number(this.value()[key].toFixed(5)));
  }

  private change(part: Partial<ParticleValue>): void {
    this.changed.emit({ ...this.value(), ...part });
  }
}
