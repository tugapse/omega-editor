// The relief generator's data for the terrain inspector: the numbers it
// edits, the presets, and a shaded preview of a relief from above. The relief
// itself is the engine's (heightField).
import {
  BiomeOptions, BiomeOverride, biomeWeightsFromBase, cloneBiomeOptions, defaultBiomes, makeBiome, MAX_BIOMES, ReliefArea, reliefField, ReliefFieldOptions,
  sampleField, TerrainBiome,
} from 'omega-game-engine';
import { scoped } from '../../i18n/i18n';

const tr = scoped('editor.scene.terrain_generator');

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
  { id: 'default', get label() { return tr('preset.default'); }, settings: { ...RELIEF_DEFAULT } },
  { id: 'hills', get label() { return tr('preset.hills'); }, settings: { scale: 300, amplitude: 55, base: 10, octaves: 4, persistence: 0.45, ridges: 0, sharpness: 1, warp: 0.25, island: 0 } },
  { id: 'mountains', get label() { return tr('preset.mountains'); }, settings: { scale: 420, amplitude: 180, base: -4, octaves: 6, persistence: 0.48, ridges: 0.8, sharpness: 1.7, warp: 0.3, island: 0 } },
  { id: 'island', get label() { return tr('preset.island'); }, settings: { scale: 220, amplitude: 110, base: 22, octaves: 5, persistence: 0.47, ridges: 0.25, sharpness: 1.25, warp: 0.35, island: 0.9 } },
  { id: 'plains', get label() { return tr('preset.plains'); }, settings: { scale: 640, amplitude: 34, base: 14, octaves: 3, persistence: 0.4, ridges: 0, sharpness: 2.2, warp: 0.1, island: 0 } },
  { id: 'canyons', get label() { return tr('preset.canyons'); }, settings: { scale: 260, amplitude: 80, base: -10, octaves: 5, persistence: 0.42, ridges: 1, sharpness: 0.6, warp: 0.55, island: 0 } },
  { id: 'dunes', get label() { return tr('preset.dunes'); }, settings: { scale: 120, amplitude: 14, base: 4, octaves: 2, persistence: 0.35, ridges: 0.6, sharpness: 0.8, warp: 0.6, island: 0 } },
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
    get label() { return tr('group.size'); },
    fields: [
      { key: 'scale', get label() { return tr('label.feature_size'); }, get hint() { return tr('hint.feature_size'); }, min: 40, max: 1000, step: 10, unit: 'm' },
      { key: 'amplitude', get label() { return tr('label.height'); }, get hint() { return tr('hint.height'); }, min: 0, max: 300, step: 1, unit: 'm' },
      { key: 'base', get label() { return tr('label.base'); }, get hint() { return tr('hint.base'); }, min: -100, max: 100, step: 1, unit: 'm' },
    ],
  },
  {
    get label() { return tr('group.features'); },
    fields: [
      { key: 'octaves', get label() { return tr('label.detail'); }, get hint() { return tr('hint.detail'); }, min: 1, max: 8, step: 1 },
      { key: 'persistence', get label() { return tr('label.roughness'); }, get hint() { return tr('hint.roughness'); }, min: 0.2, max: 0.75, step: 0.01, percent: true },
      { key: 'ridges', get label() { return tr('label.ridges'); }, get hint() { return tr('hint.ridges'); }, min: 0, max: 1, step: 0.01, percent: true },
    ],
  },
  {
    get label() { return tr('group.easing'); },
    fields: [
      { key: 'sharpness', get label() { return tr('label.height_curve'); }, get hint() { return tr('hint.height_curve'); }, min: 0.4, max: 3, step: 0.05 },
    ],
  },
  {
    get label() { return tr('group.shape'); },
    fields: [
      { key: 'warp', get label() { return tr('label.twist'); }, get hint() { return tr('hint.twist'); }, min: 0, max: 1, step: 0.01, percent: true },
      { key: 'island', get label() { return tr('preset.island'); }, get hint() { return tr('label.island'); }, min: 0, max: 1, step: 0.01, percent: true },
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
/**
 * The relief from above, tinted by the biomes when there are some. `flat`:
 * only the biomes' colours, no light and shade (their regions and fades read
 * clearly).
 */
export function reliefPreview(settings: ReliefSettings, area: ReliefArea, size = 112, biomes: BiomeOptions | null = null, overrides: BiomeOverride[] = [], flat = false): ReliefPreview {
  const f = reliefField({ ...settings, biomes }, area, null, overrides);
  const field = sampleField(f.height, area, size);
  // With biomes each point is tinted by theirs.
  const w = new Float32Array(MAX_BIOMES);
  const colors = biomes?.biomes.map((b, k) => (b.color ?? BIOME_COLORS[k % BIOME_COLORS.length]).map((v) => v * 255)) ?? [];
  const tint = f.biomes && colors.length
    ? (i: number, j: number): number[] => {
        f.biomes!(area.x0 + (area.x1 - area.x0) * i / (size - 1), area.z0 + (area.z1 - area.z0) * j / (size - 1), w);
        const out = [0, 0, 0];
        colors.forEach((c, k) => { for (let q = 0; q < 3; q++) out[q] += c[q] * w[k]; });
        return out;
      }
    : null;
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
      const shade = flat && tint ? 1 : Math.min(Math.max(0.75 + (-dx - dz) * 0.6, 0.35), 1.25);
      const [r, g, b] = tint ? tint(i, j) : t < 0.45 ? mix([62, 104, 48], [118, 132, 70], t / 0.45)
        : t < 0.75 ? mix([118, 132, 70], [124, 106, 84], (t - 0.45) / 0.3)
        : t < 0.9 ? mix([124, 106, 84], [140, 138, 134], (t - 0.75) / 0.15)
        : mix([140, 138, 134], [236, 240, 246], (t - 0.9) / 0.1);
      const k = (j * size + i) * 4;
      rgba[k] = r * shade; rgba[k + 1] = g * shade; rgba[k + 2] = b * shade; rgba[k + 3] = 255;
    }
  }
  return { rgba, size, min, max };
}

/**
 * The biomes along the height noise, lowest (left) to highest (right): each
 * band in its colour, the fades between them as wide as `blend` makes them.
 * RGBA, `width` × 1.
 */
export function biomeBar(biomes: BiomeOptions, width: number): Uint8ClampedArray {
  const colors = biomes.biomes.map((b, k) => (b.color ?? BIOME_COLORS[k % BIOME_COLORS.length]).map((v) => v * 255));
  const w = new Float32Array(MAX_BIOMES);
  const out = new Uint8ClampedArray(width * 4);
  for (let i = 0; i < width; i++) {
    biomeWeightsFromBase(biomes, (i + 0.5) / width, w);
    const c = [0, 0, 0];
    colors.forEach((col, k) => { for (let q = 0; q < 3; q++) c[q] += col[q] * w[k]; });
    out.set([c[0], c[1], c[2], 255], i * 4);
  }
  return out;
}

function mix(a: number[], b: number[], t: number): number[] {
  return a.map((v, k) => v + (b[k] - v) * t);
}

// ---- Biomes ----

/** Colours (0 to 1) for biomes that have none. */
export const BIOME_COLORS: [number, number, number][] = [
  [0.55, 0.72, 0.36], [0.3, 0.55, 0.25], [0.5, 0.45, 0.38], [0.88, 0.9, 0.94],
];

export interface BiomeField {
  key: 'scale' | 'height' | 'offset' | 'blend' | 'spread';
  label: string;
  hint: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
  percent?: boolean;
}

/** The base layer's numbers. */
export const BIOME_FIELDS: BiomeField[] = [
  { key: 'scale', get label() { return tr('hint.island'); }, get hint() { return tr('hint.region_size'); }, min: 300, max: 8000, step: 50, unit: 'm' },
  { key: 'height', get label() { return tr('label.noise_height'); }, get hint() { return tr('hint.noise_height'); }, min: 0, max: 400, step: 1, unit: 'm' },
  { key: 'offset', get label() { return tr('label.offset'); }, get hint() { return tr('hint.offset'); }, min: -150, max: 150, step: 1, unit: 'm' },
  { key: 'blend', get label() { return tr('label.biome_fade'); }, get hint() { return tr('hint.biome_fade'); }, min: 0, max: 0.3, step: 0.01, percent: true },
  { key: 'spread', get label() { return tr('label.chunk_fade'); }, get hint() { return tr('hint.chunk_fade'); }, min: 0, max: 256, step: 4, unit: 'm' },
];

/** The biomes a terrain starts with when they are turned on. */
export function startingBiomes(): BiomeOptions {
  return defaultBiomes();
}

/** A new biome after the others (up to MAX_BIOMES): hills, ending at the top. */
export function addBiome(o: BiomeOptions): BiomeOptions {
  if (o.biomes.length >= MAX_BIOMES) return o;
  const out = cloneBiomeOptions(o);
  const k = out.biomes.length;
  // Room for it: the last one so far ends halfway between its start and the top.
  if (k > 0) {
    const start = k > 1 ? out.biomes[k - 2].upTo : 0;
    out.biomes[k - 1].upTo = start + (1 - start) / 2;
  }
  out.biomes.push(makeBiome(tr('biome.name_placeholder', { k: k + 1 }), 1, { color: BIOME_COLORS[k % BIOME_COLORS.length] }));
  return out;
}

export function removeBiome(o: BiomeOptions, k: number): BiomeOptions {
  if (o.biomes.length <= 1) return o;
  const out = cloneBiomeOptions(o);
  out.biomes.splice(k, 1);
  out.biomes[out.biomes.length - 1].upTo = 1;
  return out;
}

/** A change to one biome, keeping the `upTo`s in order (each at least a little above the one before). */
export function setBiome(o: BiomeOptions, k: number, change: Partial<TerrainBiome>): BiomeOptions {
  const out = cloneBiomeOptions(o);
  out.biomes[k] = { ...out.biomes[k], ...change };
  const n = out.biomes.length;
  for (let i = 0; i < n; i++) {
    const lo = i > 0 ? out.biomes[i - 1].upTo + 0.02 : 0.02;
    const hi = 1 - (n - 1 - i) * 0.02;
    out.biomes[i].upTo = i === n - 1 ? 1 : Math.min(Math.max(out.biomes[i].upTo, lo), hi);
  }
  return out;
}

/** Whether a biome lets the rules place a layer (no list: all of them). */
export function biomeHasLayer(b: TerrainBiome, layer: number): boolean {
  return !b.layers || b.layers.includes(layer);
}

/** Lets a biome place a layer or not; a list of every layer becomes no list. */
export function toggleBiomeLayer(o: BiomeOptions, k: number, layer: number, layerCount: number): BiomeOptions {
  const b = o.biomes[k];
  const list = b.layers ? [...b.layers] : Array.from({ length: layerCount }, (_, i) => i);
  const at = list.indexOf(layer);
  if (at >= 0) list.splice(at, 1); else list.push(layer);
  list.sort((a, c) => a - c);
  const all = Array.from({ length: layerCount }, (_, i) => i).every((i) => list.includes(i));
  const out = cloneBiomeOptions(o);
  out.biomes[k].layers = all ? undefined : list;
  return out;
}

/** Whether two biome settings are the same (for "not generated yet"). */
export function sameBiomes(a: BiomeOptions | null | undefined, b: BiomeOptions | null | undefined): boolean {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}
