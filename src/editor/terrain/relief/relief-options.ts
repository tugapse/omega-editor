// The relief generator's data for the terrain inspector: the numbers it
// edits, the presets, and a shaded preview of a relief from above. The relief
// itself is the engine's (TerrainRelief.heightField).
import { ReliefFieldOptions } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';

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

/** Reads, compares and shows the settings of a relief. */
export class ReliefOptions {
  /**
   * Converts saved field options into a complete ReliefSettings object, applying defaults for missing values.
   * @param {ReliefFieldOptions | null} saved - The saved settings data.
   * @returns {ReliefSettings} The fully constructed settings object.
   */
  static from(saved?: ReliefFieldOptions | null): ReliefSettings {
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
  static withPreset(settings: ReliefSettings, id: string): ReliefSettings {
    const p = RELIEF_PRESETS.find((x) => x.id === id);
    return p ? { ...p.settings, seed: settings.seed } : settings;
  }

  /**
   * Determines which predefined preset matches the given settings, ignoring the seed value.
   * @param {ReliefSettings} settings - The settings to check against presets.
   * @returns {string | null} The ID of the matching preset, or null if none matches.
   */
  static matchingPreset(settings: ReliefSettings): string | null {
    const keys = (Object.keys(RELIEF_DEFAULT) as ReliefKey[]).filter((k): k is ReliefShapeKey => k !== 'seed');
    return RELIEF_PRESETS.find((p) => keys.every((k) => Math.abs(p.settings[k] - settings[k]) < 1e-6))?.id ?? null;
  }

  /**
   * Formats a raw numerical value according to the field's configuration (e.g., percentage or unit suffix).
   * @param {ReliefField} f - The field definition containing formatting rules.
   * @param {number} v - The raw numerical value.
   * @returns {string} The formatted string representation of the value.
   */
  static format(f: ReliefField, v: number): string {
    if (f.percent) return `${Math.round(v * 100)}%`;
    if (f.step >= 1) return `${Math.round(v)}${f.unit ? ' ' + f.unit : ''}`;
    return v.toFixed(2);
  }
}

// ---- Biomes ----

