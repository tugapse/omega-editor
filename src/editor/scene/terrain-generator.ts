// The relief generator's data for the terrain inspector: the numbers it
// edits, the presets, and a shaded preview of a relief from above. The relief
// itself is the engine's (heightField).
import { heightField, ReliefArea, ReliefFieldOptions, sampleField } from 'omega-game-engine';

/** Every number the generator edits. */
export interface ReliefSettings {
  seed: number;
  /** Metres across the largest features. */
  scale: number;
  /** Height of the relief (m). */
  amplitude: number;
  /** The middle height (m). */
  base: number;
  /** Layers of detail, each half the size of the one before. */
  octaves: number;
  /** How much each finer layer keeps. */
  persistence: number;
  /** 0 rolling hills to 1 sharp ridges. */
  ridges: number;
  /** The height curve: 1 even, over 1 flat valleys and sharp peaks, under 1 rounded tops. */
  sharpness: number;
  warp: number;
  island: number;
}

export type ReliefKey = keyof ReliefSettings;

export const RELIEF_DEFAULT: ReliefSettings = {
  seed: 1, scale: 256, amplitude: 60, base: 0, octaves: 5, persistence: 0.5, ridges: 0.3, sharpness: 1.4, warp: 0, island: 0,
};

export interface ReliefPreset { id: string; label: string; settings: Omit<ReliefSettings, 'seed'> }

export const RELIEF_PRESETS: ReliefPreset[] = [
  { id: 'default', label: 'Default', settings: { ...RELIEF_DEFAULT } },
  { id: 'hills', label: 'Hills', settings: { scale: 300, amplitude: 55, base: 10, octaves: 4, persistence: 0.45, ridges: 0, sharpness: 1, warp: 0.25, island: 0 } },
  { id: 'mountains', label: 'Mountains', settings: { scale: 420, amplitude: 180, base: -4, octaves: 6, persistence: 0.48, ridges: 0.8, sharpness: 1.7, warp: 0.3, island: 0 } },
  { id: 'island', label: 'Island', settings: { scale: 220, amplitude: 110, base: 22, octaves: 5, persistence: 0.47, ridges: 0.25, sharpness: 1.25, warp: 0.35, island: 0.9 } },
  { id: 'plains', label: 'Plains', settings: { scale: 640, amplitude: 34, base: 14, octaves: 3, persistence: 0.4, ridges: 0, sharpness: 2.2, warp: 0.1, island: 0 } },
  { id: 'canyons', label: 'Canyons', settings: { scale: 260, amplitude: 80, base: -10, octaves: 5, persistence: 0.42, ridges: 1, sharpness: 0.6, warp: 0.55, island: 0 } },
  { id: 'dunes', label: 'Dunes', settings: { scale: 120, amplitude: 14, base: 4, octaves: 2, persistence: 0.35, ridges: 0.6, sharpness: 0.8, warp: 0.6, island: 0 } },
];

/** The numbers the generator has sliders for (all but the seed). */
export type ReliefShapeKey = Exclude<ReliefKey, 'seed'>;

export interface ReliefField {
  key: ReliefShapeKey;
  label: string;
  hint: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
  /** Shown as a percentage. */
  percent?: boolean;
}

export interface ReliefGroup { label: string; fields: ReliefField[] }

/** The generator's fields, in groups: the size of things, their features, the height curve, and the shape of the whole. */
export const RELIEF_GROUPS: ReliefGroup[] = [
  {
    label: 'Size',
    fields: [
      { key: 'scale', label: 'Feature size', hint: 'Metres across the largest hills and valleys', min: 40, max: 1000, step: 10, unit: 'm' },
      { key: 'amplitude', label: 'Height', hint: 'From the lowest valley to the highest peak', min: 0, max: 300, step: 1, unit: 'm' },
      { key: 'base', label: 'Base', hint: 'The middle height', min: -100, max: 100, step: 1, unit: 'm' },
    ],
  },
  {
    label: 'Features',
    fields: [
      { key: 'octaves', label: 'Detail', hint: 'Layers of smaller bumps on the big shapes', min: 1, max: 8, step: 1 },
      { key: 'persistence', label: 'Roughness', hint: 'How strong the small bumps are', min: 0.2, max: 0.75, step: 0.01, percent: true },
      { key: 'ridges', label: 'Ridges', hint: 'Rolling hills to sharp crests', min: 0, max: 1, step: 0.01, percent: true },
    ],
  },
  {
    label: 'Easing',
    fields: [
      { key: 'sharpness', label: 'Height curve', hint: 'Under 1: rounded tops, plateaus. Over 1: flat valleys, steep peaks', min: 0.4, max: 3, step: 0.05 },
    ],
  },
  {
    label: 'Shape',
    fields: [
      { key: 'warp', label: 'Twist', hint: 'Bends the relief into winding valleys and ridges', min: 0, max: 1, step: 0.01, percent: true },
      { key: 'island', label: 'Island', hint: 'Sinks the edges into a coast', min: 0, max: 1, step: 0.01, percent: true },
    ],
  },
];

/** A relief's settings from what a terrain saved (any missing number is the default). */
export function reliefFrom(saved?: ReliefFieldOptions | null): ReliefSettings {
  const out = { ...RELIEF_DEFAULT };
  if (saved) for (const k of Object.keys(out) as ReliefKey[]) {
    const v = (saved as Record<string, unknown>)[k];
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
  }
  return out;
}

/** The settings with a preset's numbers (the seed is kept). */
export function withPreset(settings: ReliefSettings, id: string): ReliefSettings {
  const p = RELIEF_PRESETS.find((x) => x.id === id);
  return p ? { ...p.settings, seed: settings.seed } : settings;
}

/** The preset the settings match, seed aside, or null. */
export function matchingReliefPreset(settings: ReliefSettings): string | null {
  const keys = (Object.keys(RELIEF_DEFAULT) as ReliefKey[]).filter((k): k is ReliefShapeKey => k !== 'seed');
  return RELIEF_PRESETS.find((p) => keys.every((k) => Math.abs(p.settings[k] - settings[k]) < 1e-6))?.id ?? null;
}

/** A field's value as shown beside its slider. */
export function formatReliefValue(f: ReliefField, v: number): string {
  if (f.percent) return `${Math.round(v * 100)}%`;
  if (f.step >= 1) return `${Math.round(v)}${f.unit ? ' ' + f.unit : ''}`;
  return v.toFixed(2);
}

export interface ReliefPreview { rgba: Uint8ClampedArray; size: number; min: number; max: number }

/**
 * A size × size picture of a relief over `area` (north, −z, up): tinted by
 * height (green low, brown, grey, white high) and shaded from the north-west.
 */
export function reliefPreview(settings: ReliefSettings, area: ReliefArea, size = 112): ReliefPreview {
  const field = sampleField(heightField(settings, area), area, size);
  const { heights, min, max } = field;
  const range = Math.max(max - min, 1e-3);
  const cell = Math.max((area.x1 - area.x0) / (size - 1), 1e-3);
  const rgba = new Uint8ClampedArray(size * size * 4);
  const at = (i: number, j: number) => heights[Math.min(Math.max(j, 0), size - 1) * size + Math.min(Math.max(i, 0), size - 1)];
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const h = at(i, j), t = (h - min) / range;
      // Light from the north-west, slopes as steep as they are in metres.
      const dx = (at(i + 1, j) - at(i - 1, j)) / (2 * cell), dz = (at(i, j + 1) - at(i, j - 1)) / (2 * cell);
      const shade = Math.min(Math.max(0.75 + (-dx - dz) * 0.6, 0.35), 1.25);
      const [r, g, b] = t < 0.45 ? mix([62, 104, 48], [118, 132, 70], t / 0.45)
        : t < 0.75 ? mix([118, 132, 70], [124, 106, 84], (t - 0.45) / 0.3)
        : t < 0.9 ? mix([124, 106, 84], [140, 138, 134], (t - 0.75) / 0.15)
        : mix([140, 138, 134], [236, 240, 246], (t - 0.9) / 0.1);
      const k = (j * size + i) * 4;
      rgba[k] = r * shade; rgba[k + 1] = g * shade; rgba[k + 2] = b * shade; rgba[k + 3] = 255;
    }
  }
  return { rgba, size, min, max };
}

function mix(a: number[], b: number[], t: number): number[] {
  return a.map((v, k) => v + (b[k] - v) * t);
}
