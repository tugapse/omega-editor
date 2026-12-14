// The relief generator's data for the terrain inspector: the numbers it
// edits, the presets, and a shaded preview of a relief from above. The relief
// itself is the engine's (heightField).
import {
  BiomeOptions, BiomeOverride, biomeWeightsFromBase, cloneBiomeOptions, defaultBiomes, makeBiome, MAX_BIOMES, ReliefArea, reliefField, ReliefFieldOptions,
  sampleField, TerrainBiome,
} from 'omega-game-engine';
import { scoped } from '../../i18n/i18n';

const tr = scoped('editor.scene.terrain_generator');

/**
 * Defines all numerical parameters that the terrain relief generator can modify.
 * @interface ReliefSettings
 */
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

/**
 * Type alias for keys in ReliefSettings, excluding 'seed'.
 * @type {ReliefKey}
 */
export type ReliefKey = keyof ReliefSettings;

/**
 * Default settings for the relief generator.
 * @type {ReliefSettings}
 */
export const RELIEF_DEFAULT: ReliefSettings = {
  seed: 1, scale: 256, amplitude: 60, base: 0, octaves: 5, persistence: 0.5, ridges: 0.3, sharpness: 1.4, warp: 0, island: 0,
};

/**
 * Defines a predefined set of relief settings.
 * @interface ReliefPreset
 */
export interface ReliefPreset { id: string; label: string; settings: Omit<ReliefSettings, 'seed'> }

/**
 * Collection of predefined relief presets for quick application.
 * @type {ReliefPreset[]}
 */
export const RELIEF_PRESETS: ReliefPreset[] = [
  { id: 'default', get label() { return tr('preset.default'); }, settings: { ...RELIEF_DEFAULT } },
  { id: 'hills', get label() { return tr('preset.hills'); }, settings: { scale: 300, amplitude: 55, base: 10, octaves: 4, persistence: 0.45, ridges: 0, sharpness: 1, warp: 0.25, island: 0 } },
  { id: 'mountains', get label() { return tr('preset.mountains'); }, settings: { scale: 420, amplitude: 180, base: -4, octaves: 6, persistence: 0.48, ridges: 0.8, sharpness: 1.7, warp: 0.3, island: 0 } },
  { id: 'island', get label() { return tr('preset.island'); }, settings: { scale: 220, amplitude: 110, base: 22, octaves: 5, persistence: 0.47, ridges: 0.25, sharpness: 1.25, warp: 0.35, island: 0.9 } },
  { id: 'plains', get label() { return tr('preset.plains'); }, settings: { scale: 640, amplitude: 34, base: 14, octaves: 3, persistence: 0.4, ridges: 0, sharpness: 2.2, warp: 0.1, island: 0 } },
  { id: 'canyons', get label() { return tr('preset.canyons'); }, settings: { scale: 260, amplitude: 80, base: -10, octaves: 5, persistence: 0.42, ridges: 1, sharpness: 0.6, warp: 0.55, island: 0 } },
  { id: 'dunes', get label() { return tr('preset.dunes'); }, settings: { scale: 120, amplitude: 14, base: 4, octaves: 2, persistence: 0.35, ridges: 0.6, sharpness: 0.8, warp: 0.6, island: 0 } },
];

/**
 * Type alias for keys in ReliefSettings, excluding 'seed'.
 * @type {ReliefShapeKey}
 */
export type ReliefShapeKey = Exclude<ReliefKey, 'seed'>;

/**
 * Defines a specific field (like scale or amplitude) that the generator exposes for user tuning.
 * @interface ReliefField
 */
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

/**
 * Groups related relief fields together for UI organization.
 * @interface ReliefGroup
 */
export interface ReliefGroup { label: string; fields: ReliefField[] }

/**
 * Configuration structure defining all the adjustable parameters for the terrain generator,
 * organized into logical groups for the editor interface.
 * @type {ReliefGroup[]}
 */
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

/**
 * Converts saved field options into a complete ReliefSettings object, applying defaults for missing values.
 * @param {ReliefFieldOptions | null} saved - The saved settings data.
 * @returns {ReliefSettings} The fully constructed settings object.
 */
export function reliefFrom(saved?: ReliefFieldOptions | null): ReliefSettings {
  const out = { ...RELIEF_DEFAULT };
  if (saved) for (const k of Object.keys(out) as ReliefKey[]) {
    const v = (saved as Record<string, unknown>)[k];
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
  }
  return out;
}

/**
 * Merges a preset's settings into a base settings object, preserving the original seed.
 * @param {ReliefSettings} settings - The base settings object.
 * @param {string} id - The ID of the preset to apply.
 * @returns {ReliefSettings} The new settings object with preset values applied.
 */
export function withPreset(settings: ReliefSettings, id: string): ReliefSettings {
  const p = RELIEF_PRESETS.find((x) => x.id === id);
  return p ? { ...p.settings, seed: settings.seed } : settings;
}

/**
 * Determines which predefined preset matches the given settings, ignoring the seed value.
 * @param {ReliefSettings} settings - The settings to check against presets.
 * @returns {string | null} The ID of the matching preset, or null if none matches.
 */
export function matchingReliefPreset(settings: ReliefSettings): string | null {
  const keys = (Object.keys(RELIEF_DEFAULT) as ReliefKey[]).filter((k): k is ReliefShapeKey => k !== 'seed');
  return RELIEF_PRESETS.find((p) => keys.every((k) => Math.abs(p.settings[k] - settings[k]) < 1e-6))?.id ?? null;
}

/**
 * Formats a raw numerical value according to the field's configuration (e.g., percentage or unit suffix).
 * @param {ReliefField} f - The field definition containing formatting rules.
 * @param {number} v - The raw numerical value.
 * @returns {string} The formatted string representation of the value.
 */
export function formatReliefValue(f: ReliefField, v: number): string {
  if (f.percent) return `${Math.round(v * 100)}%`;
  if (f.step >= 1) return `${Math.round(v)}${f.unit ? ' ' + f.unit : ''}`;
  return v.toFixed(2);
}

/**
 * Represents the output data structure for a relief preview image.
 * @interface ReliefPreview
 */
export interface ReliefPreview { rgba: Uint8ClampedArray; size: number; min: number; max: number }

/**
 * Where the generator acts, for a preview of what it would make: the relief
 * blended into the ground there is by the weight.
 * @interface ReliefBlend
 */
export interface ReliefBlend {
  /** The weight (0 to 1) at a point of terrain space. */
  weight: (x: number, z: number) => number;
  /** The ground's height there now (undefined off the chunks). */
  current: (x: number, z: number) => number | undefined;
}

/**
 * Generates a visual preview of the terrain relief.
 * This function produces a size × size image tinted by height (or biomes) and shaded from the north-west.
 *
 * @param {ReliefSettings} settings - The parameters defining the terrain shape.
 * @param {ReliefArea} area - The geographical area over which to generate the relief.
 * @param {number} [size=112] - The resolution (width/height) of the output preview image.
 * @param {BiomeOptions | null} [biomes=null] - Optional biome data to tint the relief with.
 * @param {BiomeOverride[]} [overrides=[]] - Optional overrides for biome placement.
 * @param {boolean} [flat=false] - If true, only biome colors are used, ignoring height shading.
 * @param {ReliefBlend | null} [blend=null] - Where the generator acts: the preview shows the relief blended into the ground.
 * @returns {ReliefPreview} The generated preview data.
 */
export function reliefPreview(settings: ReliefSettings, area: ReliefArea, size = 112, biomes: BiomeOptions | null = null, overrides: BiomeOverride[] = [], flat = false, blend: ReliefBlend | null = null): ReliefPreview {
  const f = reliefField({ ...settings, biomes }, area, null, overrides);
  const height = blend
    ? (x: number, z: number): number => {
        const w = blend.weight(x, z), now = blend.current(x, z);
        if (now === undefined || w >= 1) return f.height(x, z);
        return w <= 0 ? now : now + (f.height(x, z) - now) * w;
      }
    : f.height;
  const field = sampleField(height, area, size);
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
  return shadeField(field, area, size, tint, flat);
}


/**
 * A shaded picture of any height function over an area (no biome tint).
 * @param height Height at world (x, z).
 * @param area The area.
 * @param size Side of the picture, in pixels.
 * @returns The picture and the height range.
 */
export function heightPreview(height: (x: number, z: number) => number, area: ReliefArea, size = 112): ReliefPreview {
  return shadeField(sampleField(height, area, size), area, size, null, false);
}

/** Colours sampled heights by height and shades them by slope; `tint` replaces the colour. */
function shadeField(
  field: { heights: Float32Array | number[]; min: number; max: number },
  area: ReliefArea, size: number, tint: ((i: number, j: number) => number[]) | null, flat: boolean,
): ReliefPreview {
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
 * Generates a horizontal bar visualization showing the distribution of biomes across the height range.
 *
 * @param {BiomeOptions} biomes - The biome configuration to visualize.
 * @param {number} width - The width of the output bar (number of pixels/samples).
 * @returns {Uint8ClampedArray} An RGBA array representing the biome bar.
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

/**
 * Linearly interpolates between two color arrays (a and b) based on a factor t.
 * @param {number[]} a - The starting color array.
 * @param {number[]} b - The ending color array.
 * @param {number} t - The interpolation factor (0 to 1).
 * @returns {number[]} The resulting interpolated color array.
 */
function mix(a: number[], b: number[], t: number): number[] {
  return a.map((v, k) => v + (b[k] - v) * t);
}

// ---- Biomes ----

/**
 * Default color palette (0 to 1) for biomes that lack specific color definitions.
 * @type {[number, number, number][]}
 */
export const BIOME_COLORS: [number, number, number][] = [
  [0.55, 0.72, 0.36], [0.3, 0.55, 0.25], [0.5, 0.45, 0.38], [0.88, 0.9, 0.94],
];

/**
 * Defines a specific field that can be controlled within a biome system.
 * @interface BiomeField
 */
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

/**
 * The set of base parameters available for controlling biome generation.
 * @type {BiomeField[]}
 */
export const BIOME_FIELDS: BiomeField[] = [
  { key: 'scale', get label() { return tr('hint.island'); }, get hint() { return tr('hint.region_size'); }, min: 300, max: 8000, step: 50, unit: 'm' },
  { key: 'height', get label() { return tr('label.noise_height'); }, get hint() { return tr('hint.noise_height'); }, min: 0, max: 400, step: 1, unit: 'm' },
  { key: 'offset', get label() { return tr('label.offset'); }, get hint() { return tr('hint.offset'); }, min: -150, max: 150, step: 1, unit: 'm' },
  { key: 'blend', get label() { return tr('label.biome_fade'); }, get hint() { return tr('hint.biome_fade'); }, min: 0, max: 0.3, step: 0.01, percent: true },
  { key: 'spread', get label() { return tr('label.chunk_fade'); }, get hint() { return tr('hint.chunk_fade'); }, min: 0, max: 256, step: 4, unit: 'm' },
];

/**
 * Creates a default biome configuration starting point.
 * @returns {BiomeOptions} The initial biome options.
 */
export function startingBiomes(): BiomeOptions {
  return defaultBiomes();
}

/**
 * Adds a new biome layer to an existing biome configuration.
 * Adjusts the 'upTo' values of surrounding biomes to maintain proper layering.
 * @param {BiomeOptions} o - The current biome options.
 * @returns {BiomeOptions} The biome options with the new biome added.
 */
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

/**
 * Removes a biome layer at a specified index, adjusting the 'upTo' values of remaining biomes.
 * @param {BiomeOptions} o - The current biome options.
 * @param {number} k - The index of the biome to remove.
 * @returns {BiomeOptions} The biome options with the specified biome removed.
 */
export function removeBiome(o: BiomeOptions, k: number): BiomeOptions {
  if (o.biomes.length <= 1) return o;
  const out = cloneBiomeOptions(o);
  out.biomes.splice(k, 1);
  out.biomes[out.biomes.length - 1].upTo = 1;
  return out;
}

/**
 * Modifies a specific biome's properties while ensuring all 'upTo' boundaries remain correctly ordered.
 * @param {BiomeOptions} o - The current biome options.
 * @param {number} k - The index of the biome to modify.
 * @param {Partial<TerrainBiome>} change - The partial changes to apply to the biome.
 * @returns {BiomeOptions} The biome options with the updated biome.
 */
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

/**
 * Checks if a biome is configured to allow a specific terrain generation layer.
 * @param {TerrainBiome} b - The biome to check.
 * @param {number} layer - The layer number to check for.
 * @returns {boolean} True if the biome allows the layer, false otherwise.
 */
export function biomeHasLayer(b: TerrainBiome, layer: number): boolean {
  return !b.layers || b.layers.includes(layer);
}

/**
 * Toggles the inclusion of a specific layer for a biome. If the biome has no layer list,
 * it defaults to including all possible layers.
 * @param {BiomeOptions} o - The current biome options.
 * @param {number} k - The index of the biome to modify.
 * @param {number} layer - The layer number to toggle.
 * @param {number} layerCount - The total number of layers available in the system.
 * @returns {BiomeOptions} The biome options with the layer setting updated.
 */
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

/**
 * Compares two biome configurations to determine if they are identical (ignoring potential null/undefined states).
 * @param {BiomeOptions | null | undefined} a - The first biome configuration.
 * @param {BiomeOptions | null | undefined} b - The second biome configuration.
 * @returns {boolean} True if both configurations are structurally identical.
 */
export function sameBiomes(a: BiomeOptions | null | undefined, b: BiomeOptions | null | undefined): boolean {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}