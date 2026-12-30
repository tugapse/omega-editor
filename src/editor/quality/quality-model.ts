// What the Engine Quality window edits, with no Angular in it: the presets and
// the settings of a scene's own quality.
import { RenderQuality } from 'omega-game-engine';
import { scoped } from '../../i18n/i18n';

const tr = scoped('editor.quality.quality_model');

/**
 * @type {Array<{id: RenderQuality; label: string}>}
 * @description Defines the available quality presets for rendering.
 */
export const QUALITIES: { id: RenderQuality; label: string }[] = [
  { id: RenderQuality.Low, label: 'Low' },
  { id: RenderQuality.Medium, get label() { return tr('quality.preset_medium'); } },
  { id: RenderQuality.High, get label() { return tr('quality.preset_high'); } },
  { id: RenderQuality.Ultra, get label() { return tr('quality.preset_ultra'); } },
];

/**
 * @type {Array<string>}
 * @description Keys that represent multipliers applied to a scene's numerical settings.
 */
export const MULTIPLIER_KEYS = ['renderScale', 'shadowDistance', 'terrainLodBias', 'grassRadius', 'grassDensity', 'treeDensity', 'particleDensity'] as const;
/**
 * @typedef {typeof MULTIPLIER_KEYS[number]} MultiplierKey
 * @description A type alias for keys that can be used as multipliers.
 */
export type MultiplierKey = (typeof MULTIPLIER_KEYS)[number];

/**
 * @interface SceneQuality
 * @description Defines the set of quality parameters that can be set on a scene, covering both
 * render pipeline settings and terrain-specific behaviours.
 */
export interface SceneQuality {
  renderScale: number;
  dynamicResolution: boolean;
  targetFrameRate: number;
  shadowsEnabled: boolean;
  shadowDistance: number;
  shadowMapSize: number;
  shadowFilter: number;
  maxSpotShadows: number;
  maxPointShadows: number;
  reflections: number;
  clouds: number;
  postEffects: number;
  antiAliasing: number;
  terrainDetailDistance: number;
  lodBias?: number | 'mixed';
  triplanar?: boolean | 'mixed';
  parallax?: boolean | 'mixed';
  grassRadius?: number | 'mixed';
  grassDensity?: number | 'mixed';
  treeDensity?: number | 'mixed';
  treeShadows?: boolean | 'mixed';
}
/**
 * @type {keyof SceneQuality}
 * @description Type alias for keys within the SceneQuality interface.
 */
export type SceneQualityKey = keyof SceneQuality;
/**
 * @typedef {number | boolean | 'mixed' | undefined} SceneValue
 * @description The possible types for values within SceneQuality.
 */
export type SceneValue = number | boolean | 'mixed' | undefined;
