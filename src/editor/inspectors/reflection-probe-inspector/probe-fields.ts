import { ProbeUpdate, ReflectionProbe } from 'omega-game-engine';

/** A number of the probe, with the range its slider covers: labels are catalog keys. */
export interface ProbeNumber {
  key: 'intensity' | 'ambient' | 'blend' | 'range' | 'everyFrames';
  label: string;
  hint: string;
  max: number;
  step: number;
  unit: 'm' | '%' | '×' | '';
}

/** How often a probe that keeps renewing does it. */
export const PROBE_EVERY: ProbeNumber = { key: 'everyFrames', label: 'label.every_frames', hint: 'info.every_frames', max: 600, step: 1, unit: '' };

export const PROBE_NUMBERS: readonly ProbeNumber[] = [
  { key: 'intensity', label: 'label.intensity', hint: 'info.intensity', max: 4, step: 0.05, unit: '×' },
  { key: 'ambient', label: 'label.ambient', hint: 'info.ambient', max: 1, step: 0.05, unit: '%' },
  { key: 'blend', label: 'label.blend', hint: 'info.blend', max: 20, step: 0.1, unit: 'm' },
  { key: 'range', label: 'label.range', hint: 'info.range', max: 2000, step: 1, unit: 'm' },
];

export const PROBE_UPDATES: readonly { value: ProbeUpdate; label: string }[] = [
  { value: ProbeUpdate.Load, label: 'option.update_load' },
  { value: ProbeUpdate.Frames, label: 'option.update_frames' },
  { value: ProbeUpdate.Script, label: 'option.update_script' },
];

export const PROBE_SIZES = [64, 128, 256, 512] as const;

/** Reads and writes a probe's numbers, as the inspector shows them. */
export class ProbeFields {
  /** A number, for people: 0.5 → "50%", "1.0 m". */
  static text(probe: ReflectionProbe, field: ProbeNumber): string {
    const { value } = probe[field.key];
    if (field.unit === '%') return `${Math.round(value * 100)}%`;
    const text = value.toFixed(field.step >= 1 ? 0 : field.step >= 0.1 ? 1 : 2);
    return field.unit === 'm' ? `${text} m` : `${text}${field.unit}`;
  }

  static min(field: ProbeNumber): number {
    return field.key === 'range' || field.key === 'everyFrames' ? 1 : 0;
  }
}
