import { WaterBehaviour, WaterReflection } from 'omega-game-engine';

/** A number of the water and the range its slider covers. */
export interface WaterNumber {
  kind: 'number';
  key: 'waveHeight' | 'waveLength' | 'waveDirection' | 'waveSpeed' | 'choppiness' | 'ripples' | 'colorDepth' | 'clarity' | 'refraction'
    | 'reflection' | 'glint' | 'foam' | 'foamDepth' | 'foamSize' | 'foamSpeed' | 'crestFoam'
    | 'underwater' | 'underwaterSight' | 'underwaterSway' | 'caustics' | 'sunRays';
  label: string;
  hint?: string;
  min: number;
  max: number;
  step: number;
  /** What it is in: metres, degrees, or a part of one shown as a percentage. */
  unit: 'm' | '°' | '%' | '×';
}

export interface WaterColor {
  kind: 'color';
  key: 'shallowColor' | 'deepColor' | 'reflectionColor' | 'foamColor';
  label: string;
}

/** What the water mirrors. */
export interface WaterChoice {
  kind: 'choice';
  key: 'reflectionSource';
  label: string;
  hint?: string;
  options: { value: WaterReflection; label: string }[];
}

export type WaterField = WaterNumber | WaterColor | WaterChoice;

export interface WaterSection {
  title: string;
  fields: WaterField[];
}

const number = (
  key: WaterNumber['key'], label: string, unit: WaterNumber['unit'], min: number, max: number, step: number, hint?: string,
): WaterNumber => ({ kind: 'number', key, label, unit, min, max, step, hint });
const color = (key: WaterColor['key'], label: string): WaterColor => ({ kind: 'color', key, label });

/** What the water's inspector shows, in order. Labels are catalog keys. */
export const WATER_SECTIONS: readonly WaterSection[] = [
  {
    title: 'title.waves',
    fields: [
      number('waveHeight', 'label.wave_height', 'm', 0, 4, 0.01, 'info.wave_height'),
      number('waveLength', 'label.wave_length', 'm', 0.5, 80, 0.5, 'info.wave_length'),
      number('waveDirection', 'label.wave_direction', '°', 0, 360, 1),
      number('waveSpeed', 'label.wave_speed', '×', 0, 3, 0.05),
      number('choppiness', 'label.choppiness', '%', 0, 1, 0.01, 'info.choppiness'),
      number('ripples', 'label.ripples', '%', 0, 2, 0.01, 'info.ripples'),
    ],
  },
  {
    title: 'title.color',
    fields: [
      color('shallowColor', 'label.shallow_color'),
      color('deepColor', 'label.deep_color'),
      number('colorDepth', 'label.color_depth', 'm', 0.1, 40, 0.1, 'info.color_depth'),
      number('clarity', 'label.clarity', 'm', 0.1, 40, 0.1, 'info.clarity'),
      number('refraction', 'label.refraction', '%', 0, 2, 0.01, 'info.refraction'),
    ],
  },
  {
    title: 'title.foam',
    fields: [
      number('foam', 'label.foam', '%', 0, 1, 0.01),
      color('foamColor', 'label.foam_color'),
      number('foamDepth', 'label.foam_depth', 'm', 0, 4, 0.01, 'info.foam_depth'),
      number('foamSize', 'label.foam_size', 'm', 0.05, 3, 0.05),
      number('foamSpeed', 'label.foam_speed', '×', 0, 4, 0.05),
      number('crestFoam', 'label.crest_foam', '%', 0, 1, 0.01, 'info.crest_foam'),
    ],
  },
  {
    title: 'title.light',
    fields: [
      {
        kind: 'choice', key: 'reflectionSource', label: 'label.reflection_source', hint: 'info.reflection_source',
        options: [{ value: 'scene', label: 'option.reflection_scene' }, { value: 'sky', label: 'option.reflection_sky' }, { value: 'color', label: 'option.reflection_color' }],
      },
      color('reflectionColor', 'label.reflection_color'),
      number('reflection', 'label.reflection', '%', 0, 1, 0.01, 'info.reflection'),
      number('glint', 'label.glint', '%', 0, 3, 0.01),
    ],
  },
  {
    title: 'title.underwater',
    fields: [
      number('underwater', 'label.underwater', '%', 0, 1, 0.01, 'info.underwater'),
      number('underwaterSight', 'label.underwater_sight', 'm', 1, 150, 1, 'info.underwater_sight'),
      number('underwaterSway', 'label.underwater_sway', '%', 0, 2, 0.01, 'info.underwater_sway'),
      number('caustics', 'label.caustics', '%', 0, 2, 0.01, 'info.caustics'),
      number('sunRays', 'label.sun_rays', '%', 0, 2, 0.01, 'info.sun_rays'),
    ],
  },
];

/** The reflection's colour a water starts with: the sky is not tinted, and a single colour is a sky's. */
const REFLECTION_COLORS: Record<WaterReflection, [number, number, number]> = { scene: [1, 1, 1], sky: [1, 1, 1], color: [0.66, 0.8, 0.92] };

/** Reads and writes the fields of a water, as the inspector's inputs take them. */
export class WaterFields {
  /** A number, for people: 0.5 → "50%", "0.25 m". */
  static text(water: WaterBehaviour, field: WaterNumber): string {
    const value = water[field.key];
    if (field.unit === '%') return `${Math.round(value * 100)}%`;
    const digits = field.step >= 1 ? 0 : field.step >= 0.1 ? 1 : 2;
    return field.unit === 'm' ? `${value.toFixed(digits)} m` : `${value.toFixed(digits)}${field.unit}`;
  }

  static setNumber(water: WaterBehaviour, field: WaterNumber, value: number): void {
    if (Number.isFinite(value)) water[field.key] = Math.max(field.min, value);
  }

  /** Changes what the water mirrors; a reflection colour nobody chose becomes the other's. */
  static setReflection(water: WaterBehaviour, to: WaterReflection): void {
    const color = water.reflectionColor, before = REFLECTION_COLORS[water.reflectionSource], after = REFLECTION_COLORS[to];
    if ([color.r, color.g, color.b].every((v, i) => Math.abs(v - before[i]) < 0.005)) color.set(...after, 1);
    water.reflectionSource = to;
  }

  /** A colour as #rrggbb. */
  static hex(water: WaterBehaviour, field: WaterColor): string {
    const c = water[field.key];
    return '#' + [c.r, c.g, c.b].map((v) => Math.round(Math.min(Math.max(v, 0), 1) * 255).toString(16).padStart(2, '0')).join('');
  }

  static setHex(water: WaterBehaviour, field: WaterColor, hex: string): void {
    const n = parseInt(hex.slice(1), 16);
    if (Number.isFinite(n)) water[field.key].set(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1);
  }
}
