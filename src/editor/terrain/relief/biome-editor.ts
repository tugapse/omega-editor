import { BiomeOptions, cloneBiomeOptions, defaultBiomes, makeBiome, MAX_BIOMES, TerrainBiome } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.scene.terrain_generator');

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

/** Edits of a terrain's biomes. Each returns new options and leaves those it was given alone. */
export class BiomeEditor {
  /**
   * Creates a default biome configuration starting point.
   * @returns {BiomeOptions} The initial biome options.
   */
  static starting(): BiomeOptions {
    return defaultBiomes();
  }

  /**
   * Adds a new biome layer to an existing biome configuration.
   * Adjusts the 'upTo' values of surrounding biomes to maintain proper layering.
   * @param {BiomeOptions} o - The current biome options.
   * @returns {BiomeOptions} The biome options with the new biome added.
   */
  static add(o: BiomeOptions): BiomeOptions {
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
  static remove(o: BiomeOptions, k: number): BiomeOptions {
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
  static update(o: BiomeOptions, k: number, change: Partial<TerrainBiome>): BiomeOptions {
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
  static hasLayer(b: TerrainBiome, layer: number): boolean {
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
  static toggleLayer(o: BiomeOptions, k: number, layer: number, layerCount: number): BiomeOptions {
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
  static same(a: BiomeOptions | null | undefined, b: BiomeOptions | null | undefined): boolean {
    return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  }
}
