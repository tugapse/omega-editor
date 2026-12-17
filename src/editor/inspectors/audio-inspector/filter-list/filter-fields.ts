import { AudioFilter } from 'omega-game-engine';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.inspectors.audio_inspector');

/** How a filter's field is edited. */
export interface FilterField {
  key: string;
  label: string;
  kind: 'range' | 'number' | 'toggle' | 'text';
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  /** The slider goes in equal ratios (a frequency): its ends are the logarithms. */
  log?: boolean;
}

const frequency = (): FilterField => ({ key: 'frequency', label: tr('label.frequency'), kind: 'range', min: 20, max: 20000, unit: 'Hz', log: true });
const resonance = (): FilterField => ({ key: 'resonance', label: tr('label.resonance'), kind: 'range', min: 0, max: 24, step: 0.5, unit: 'dB' });
const mix = (): FilterField => ({ key: 'mix', label: tr('label.mix'), kind: 'range', min: 0, max: 1, step: 0.01 });

interface KnownFilter {
  label: () => string;
  fields: () => FilterField[];
}

/** The engine's filters, by class name. */
const KNOWN: Record<string, KnownFilter> = {
  LowPassFilter: { label: () => tr('filter.low_pass'), fields: () => [frequency(), resonance()] },
  HighPassFilter: { label: () => tr('filter.high_pass'), fields: () => [frequency(), resonance()] },
  BandPassFilter: {
    label: () => tr('filter.band_pass'),
    fields: () => [frequency(), { key: 'width', label: tr('label.width'), kind: 'range', min: 0.1, max: 6, step: 0.1, unit: tr('label.octaves') }],
  },
  EchoFilter: {
    label: () => tr('filter.echo'),
    fields: () => [
      { key: 'time', label: tr('label.echo_time'), kind: 'range', min: 0.02, max: 2, step: 0.01, unit: 's' },
      { key: 'feedback', label: tr('label.feedback'), kind: 'range', min: 0, max: 0.95, step: 0.01 },
      mix(),
    ],
  },
  ReverbFilter: {
    label: () => tr('filter.reverb'),
    fields: () => [
      { key: 'duration', label: tr('label.duration'), kind: 'range', min: 0.1, max: 10, step: 0.1, unit: 's' },
      { key: 'decay', label: tr('label.decay'), kind: 'range', min: 0.5, max: 8, step: 0.1 },
      mix(),
    ],
  },
  DistortionFilter: {
    label: () => tr('filter.distortion'),
    fields: () => [{ key: 'amount', label: tr('label.amount'), kind: 'range', min: 0, max: 1, step: 0.01 }],
  },
};

/** A filter's fields, and how the sliders show them. */
export class FilterFields {
  /** A filter's name for people: the engine's are translated, a project's own are read from the class name. */
  static label(className: string): string {
    const known = KNOWN[className];
    if (known) return known.label();
    const words = className.replace(/Filter$/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').trim();
    return words || className;
  }

  /** The fields of a filter to edit; those of a project's own filter are its plain properties. */
  static of(filter: AudioFilter): FilterField[] {
    const known = KNOWN[filter.className];
    if (known) return known.fields();
    const fields: FilterField[] = [];
    for (const key of Object.keys(filter)) {
      if (key[0] === '_' || key === 'enabled' || key === 'name') continue;
      const kind = { number: 'number', boolean: 'toggle', string: 'text' }[typeof filter[key] as string] as FilterField['kind'] | undefined;
      if (kind) fields.push({ key, label: key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase(), kind });
    }
    return fields;
  }

  /** Where the slider is for a value. */
  static toSlider(field: FilterField, value: number): number {
    return field.log ? Math.log10(Math.max(field.min ?? 1, value)) : value;
  }

  /** The value for a place of the slider; frequencies come out as whole numbers. */
  static fromSlider(field: FilterField, position: number): number {
    return field.log ? Math.round(Math.pow(10, position)) : position;
  }

  /** The slider's ends and step. */
  static sliderRange(field: FilterField): { min: number; max: number; step: number } {
    if (field.log) return { min: Math.log10(field.min!), max: Math.log10(field.max!), step: 0.005 };
    return { min: field.min ?? 0, max: field.max ?? 1, step: field.step ?? 0.01 };
  }
}

