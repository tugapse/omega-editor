import { cachedGroundTexture, GROUND_KINDS, GroundKind, PlantChannel } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';

/**
 * @description Translation scope for Terrain Inspector UI elements.
 * @type {import('omega-game-engine').Scoped}
 */
export const tr = scoped('editor.inspectors.terrain_inspector');

/**
 * @description Defines the possible tabs available within the Terrain Inspector panel.
 * @readonly
 * @enum {string}
 */
export type TerrainTab = 'sculpt' | 'paint' | 'layers' | 'plants' | 'caves' | 'chunks';

/**
 * @description A map providing human-readable names for each type of ground material.
 * @type {Record<GroundKind, string>}
 */
export const GROUND_NAMES: Record<GroundKind, string> = {
  /** @description Grass ground texture name. */
  get grass() { return tr('ground.grass'); },
  /** @description Dirt ground texture name. */
  get dirt() { return tr('ground.dirt'); },
  /** @description Rock ground texture name. */
  get rock() { return tr('ground.rock'); },
  /** @description Snow ground texture name. */
  get snow() { return tr('ground.snow'); },
  /** @description Sand ground texture name. */
  get sand() { return tr('ground.sand'); },
  /** @description Gravel ground texture name. */
  get gravel() { return tr('ground.gravel'); },
};

/**
 * @description Generates an array of options objects for ground selection in the UI.
 * @returns {{ id: GroundKind; label: string }[]} An array where each element specifies a ground kind and its localized label.
 */
export function groundOptions(): { id: GroundKind; label: string }[] {
  return GROUND_KINDS.map((k) => ({ id: k, label: GROUND_NAMES[k] }));
}

/**
 * @description Converts an RGB color array (normalized 0-1) into a hexadecimal color string.
 * @param {number[]} c - An array containing three normalized color components [R, G, B].
 * @returns {string} The hexadecimal color string (e.g., "#RRGGBB").
 */
export function hex(c: [number, number, number]): string {
  return '#' + c.map((v) => Math.round(Math.min(Math.max(v, 0), 1) * 255).toString(16).padStart(2, '0')).join('');
}

/**
 * @description Converts a hexadecimal color string into an RGB color array (normalized 0-1).
 * @param {string} h - The hexadecimal color string (e.g., "#RRGGBB").
 * @returns {[number, number, number]} An array containing the normalized color components [R, G, B].
 */
export function fromHex(h: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
}

/**
 * @description Retrieves the localized display name for a specific plant channel.
 * @param {PlantChannel} channel - The channel identifier for the plant type.
 * @returns {string} The localized name corresponding to the plant channel.
 */
export function plantChannelName(channel: PlantChannel): string {
  return {
    trees: tr('plant.trees'),
    grass: tr('ground.grass'),
    stones: tr('plant.stones'),
    rocks: tr('plant.outcrops'),
  }[channel];
}

/**
 * @description Renders a visual swatch (image URL) representing a specific ground texture.
 * It generates a temporary canvas to draw the texture data.
 * @param {GroundKind} kind - The ground kind whose swatch is to be rendered.
 * @returns {string} A data URL string pointing to the rendered texture swatch.
 */
export function renderGroundSwatch(kind: GroundKind): string {
  const t = cachedGroundTexture(kind, 64);
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  c.getContext('2d')!.putImageData(
    new ImageData(new Uint8ClampedArray(t.albedo.map((v, k) => (k % 4 === 3 ? 255 : v))), 64, 64),
    0,
    0,
  );
  return `url(${c.toDataURL()})`;
}

/**
 * @description Triggers the download of a Blob object with a specified filename.
 * @param {Blob} blob - The data blob to be downloaded.
 * @param {string} name - The desired name for the downloaded file.
 * @returns {void}
 */
export function downloadBlob(blob: Blob, name: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}