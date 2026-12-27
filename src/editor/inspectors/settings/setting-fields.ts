import { Color } from 'omega-game-engine';
import { SettingsTarget } from './settings-target';

/** Labels and hints are catalog keys of the inspector that shows them. */
interface SettingFieldBase {
  label: string;
  hint?: string;
  /** 'group.name' in the target. */
  at: string;
  /** Only in these modes of the inspector; absent: in all. */
  modes?: readonly string[];
  /** Whether it counts for this target; absent: always. */
  when?: (target: SettingsTarget) => boolean;
}

/** Any other text is shown as it is, after the number. */
export type SettingUnit = '' | 'm' | 'km' | 'h' | '°' | '%' | '×' | 'px' | (string & {});

/** A number and the range its slider covers. */
export interface SettingNumber extends SettingFieldBase {
  kind: 'number';
  min: number;
  max: number;
  step: number;
  unit: SettingUnit;
}

/** A number that is typed: it has no largest value. */
export interface SettingAmount extends SettingFieldBase {
  kind: 'amount';
  min?: number;
  step: number;
  unit: SettingUnit;
}

/** One of a choice: its name is a catalog key, or a text as it is. */
export interface SettingOption {
  value: string | number;
  label?: string;
  text?: string;
}
export interface SettingChoice extends SettingFieldBase {
  kind: 'choice';
  options: (target: SettingsTarget) => readonly SettingOption[];
}

/** The numbers of a vector, side by side. */
export interface SettingVector extends SettingFieldBase {
  kind: 'vector';
  parts: readonly ('x' | 'y' | 'z')[];
  step: number;
}

/** A number that may be by chance or along a curve (`ParticleValue`). */
export interface SettingValue extends SettingFieldBase {
  kind: 'value';
  min?: number;
  step: number;
  unit: SettingUnit;
}

/** Colours along a time, as flat numbers. */
export interface SettingGradient extends SettingFieldBase { kind: 'gradient' }
export interface SettingColor extends SettingFieldBase { kind: 'color' }
export interface SettingSwitch extends SettingFieldBase { kind: 'switch' }
export interface SettingText extends SettingFieldBase { kind: 'text' }
export type SettingField = SettingNumber | SettingAmount | SettingChoice | SettingVector | SettingColor | SettingSwitch | SettingText | SettingValue | SettingGradient;

/** Settings under a title; without one, at the top. */
export interface SettingSection {
  title?: string;
  fields: readonly SettingField[];
}

type Extra = Pick<SettingFieldBase, 'hint' | 'modes' | 'when'>;
export const number = (label: string, at: string, unit: SettingUnit, min: number, max: number, step: number, extra: Extra = {}): SettingNumber =>
  ({ kind: 'number', label: `label.${label}`, at, unit, min, max, step, ...extra });
export const amount = (label: string, at: string, unit: SettingUnit, step: number, min?: number, extra: Extra = {}): SettingAmount =>
  ({ kind: 'amount', label: `label.${label}`, at, unit, step, min, ...extra });
export const color = (label: string, at: string, extra: Extra = {}): SettingColor => ({ kind: 'color', label: `label.${label}`, at, ...extra });
export const toggle = (label: string, at: string, extra: Extra = {}): SettingSwitch => ({ kind: 'switch', label: `label.${label}`, at, ...extra });
export const text = (label: string, at: string, extra: Extra = {}): SettingText => ({ kind: 'text', label: `label.${label}`, at, ...extra });
export const vector = (label: string, at: string, parts: SettingVector['parts'], step: number, extra: Extra = {}): SettingVector =>
  ({ kind: 'vector', label: `label.${label}`, at, parts, step, ...extra });
export const value = (label: string, at: string, unit: SettingUnit, step: number, min?: number, extra: Extra = {}): SettingValue =>
  ({ kind: 'value', label: `label.${label}`, at, unit, step, min, ...extra });
export const gradient = (label: string, at: string, extra: Extra = {}): SettingGradient => ({ kind: 'gradient', label: `label.${label}`, at, ...extra });
/** Options are [value, name], the name being a key of 'option'; or what makes them of the target. */
export const choice = (
  label: string, at: string, options: readonly (readonly [string | number, string])[] | SettingChoice['options'], extra: Extra = {},
): SettingChoice => {
  const fixed = typeof options === 'function' ? null : options.map(([value, name]) => ({ value, label: `option.${name}` }));
  return { kind: 'choice', label: `label.${label}`, at, options: fixed ? () => fixed : (options as SettingChoice['options']), ...extra };
};

/** Reads and writes settings as an inspector's inputs take them. */
export class SettingFields {
  /** The ones the target has, in this mode. */
  static of(fields: readonly SettingField[], target: SettingsTarget, mode = ''): SettingField[] {
    return fields.filter((f) => (!f.modes || f.modes.includes(mode)) && target.has(f.at) && (!f.when || f.when(target)));
  }

  static number(target: SettingsTarget, field: SettingNumber): number {
    return Number(target.get(field.at));
  }

  /** A number in a box, without the digits a float adds. */
  static round(value: unknown): number {
    return Number(Number(value).toFixed(5));
  }

  /** What was typed, not under `min`; null when it is not a number. */
  static parse(typed: string, min = -Infinity): number | null {
    const value = typed.trim() === '' ? NaN : Number(typed);
    return Number.isFinite(value) ? Math.max(min, value) : null;
  }

  /** Sets one of a choice, as the type its option has. */
  static choose(target: SettingsTarget, field: SettingChoice, value: string): void {
    const option = field.options(target).find((o) => String(o.value) === value);
    if (option) target.set(field.at, option.value);
  }

  /** A number, for people: 0.5 → "50%", 17.5 → "17:30". */
  static text(target: SettingsTarget, field: SettingNumber): string {
    const value = SettingFields.number(target, field);
    if (field.unit === '%') return `${Math.round(value * 100)}%`;
    if (field.unit === 'h') {
      const minutes = Math.round(value * 60) % 1440;
      return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
    }
    const digits = [1, 0.1, 0.01, 0.001].findIndex((s) => field.step >= s);
    return `${value.toFixed(digits < 0 ? 4 : digits)}${field.unit === 'm' || field.unit === 'km' || field.unit === 'px' ? ` ${field.unit}` : field.unit}`;
  }

  /** A colour as #rrggbb. */
  static hex(target: SettingsTarget, field: SettingColor): string {
    const c = target.get(field.at) as Color;
    return '#' + [c.r, c.g, c.b].map((v) => Math.round(Math.min(Math.max(v, 0), 1) * 255).toString(16).padStart(2, '0')).join('');
  }

  static setHex(target: SettingsTarget, field: SettingColor, hex: string): void {
    const n = parseInt(hex.slice(1), 16);
    if (Number.isFinite(n)) target.setColor(field.at, ((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  }
}
