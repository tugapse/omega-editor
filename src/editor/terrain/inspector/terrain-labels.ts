import { GROUND_KINDS, GroundKind, MEASURE_GRID_METRES, PlantChannel, TerrainLayer, TerrainLayers, TerrainMaterial } from 'omega-game-engine';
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
  /** @description Forest floor texture name. */
  get forest() { return tr('ground.forest'); },
  /** @description Cobbles texture name. */
  get cobble() { return tr('ground.cobble'); },
  /** @description The grid that measures. */
  get grid() { return tr('ground.grid'); },
};

/** Texts and swatches of the terrain inspector. */
export class TerrainLabels {
  /**
   * @description Generates an array of options objects for ground selection in the UI.
   * @returns {{ id: GroundKind; label: string }[]} An array where each element specifies a ground kind and its localized label.
   */
  static groundOptions(): { id: GroundKind; label: string }[] {
    return GROUND_KINDS.map((k) => ({ id: k, label: GROUND_NAMES[k] }));
  }

  /**
   * Gives a layer another kind of ground. Its name follows when it was that of the ground, and the grid
   * comes and goes with the tiling that makes its metres true.
   * @param layer The layer.
   * @param kind The ground.
   */
  static changeGround(layer: TerrainLayer, kind: GroundKind): void {
    if (layer.name === GROUND_NAMES[layer.ground]) layer.name = GROUND_NAMES[kind];
    if (kind === 'grid') layer.tiling = MEASURE_GRID_METRES;
    else if (layer.ground === 'grid') layer.tiling = TerrainLayers.make('', kind).tiling;
    // A depth set by hand stays, and so does a flat layer of a scene from before there was one.
    if (layer.depth === TerrainLayers.depthOf(layer.ground)) layer.depth = TerrainLayers.depthOf(kind);
    layer.ground = kind;
  }

  /**
   * @description Retrieves the localized display name for a specific plant channel.
   * @param {PlantChannel} channel - The channel identifier for the plant type.
   * @returns {string} The localized name corresponding to the plant channel.
   */
  static plantChannel(channel: PlantChannel): string {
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
  static groundSwatch(kind: GroundKind): string {
    const t = TerrainMaterial.groundTexture(kind, 64);
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    c.getContext('2d')!.putImageData(
      new ImageData(new Uint8ClampedArray(t.albedo.map((v, k) => (k % 4 === 3 ? 255 : v))), 64, 64),
      0,
      0,
    );
    return `url(${c.toDataURL()})`;
  }
}

