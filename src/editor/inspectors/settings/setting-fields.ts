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
}

/** A number and the range its slider covers. */
export interface SettingNumber extends SettingFieldBase {
  kind: 'number';
  min: number;
  max: number;
  step: number;
  unit: '' | 'm' | 'km' | 'h' | '°' | '%' | '×';
}

export interface SettingColor extends SettingFieldBase { kind: 'color' }
export interface SettingSwitch extends SettingFieldBase { kind: 'switch' }
export type SettingField = SettingNumber | SettingColor | SettingSwitch;

type Extra = Pick<SettingFieldBase, 'hint' | 'modes'>;
export const number = (label: string, at: string, unit: SettingNumber['unit'], min: number, max: number, step: number, extra: Extra = {}): SettingNumber =>
  ({ kind: 'number', label: `label.${label}`, at, unit, min, max, step, ...extra });
export const color = (label: string, at: string, extra: Extra = {}): SettingColor => ({ kind: 'color', label: `label.${label}`, at, ...extra });
export const toggle = (label: string, at: string, extra: Extra = {}): SettingSwitch => ({ kind: 'switch', label: `label.${label}`, at, ...extra });

/** Reads and writes settings as an inspector's inputs take them. */
export class SettingFields {
  /** The ones the target has, in this mode. */
  static of(fields: readonly SettingField[], target: SettingsTarget, mode: string): SettingField[] {
    return fields.filter((f) => (!f.modes || f.modes.includes(mode)) && target.has(f.at));
  }

  static number(target: SettingsTarget, field: SettingNumber): number {
    return Number(target.get(field.at));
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
    return `${value.toFixed(digits < 0 ? 4 : digits)}${field.unit === 'm' || field.unit === 'km' ? ` ${field.unit}` : field.unit}`;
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
