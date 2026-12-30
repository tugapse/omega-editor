import { DEFAULT_TERRAIN_SETTINGS, MEASURE_GRID_METRES, SceneEntity, TerrainBehaviour, TerrainGrid, TerrainLayers } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.scene.terrain_factory');

/** A new flat terrain: its blocks' size and detail, and how many across and deep. */
export interface NewTerrainOptions {
  /** A block's side (m). */
  chunkSize: number;
  /** Squares along a block's side (a power of two). */
  resolution: number;
  /** Blocks along x (width) and z (depth). */
  chunksX: number;
  chunksZ: number;
}

export const NEW_TERRAIN_DEFAULT: NewTerrainOptions = { chunkSize: 128, resolution: 128, chunksX: 2, chunksZ: 2 };
export const NEW_TERRAIN_CHUNK_SIZES = [32, 64, 128, 256, 512];
export const NEW_TERRAIN_RESOLUTIONS = [32, 64, 128, 256];
/** Most blocks along one side, and in all. */
export const MAX_NEW_TERRAIN_SIDE = 16;
export const MAX_NEW_TERRAIN_CHUNKS = 128;

/** Makes terrains: flat grids, entities, and new ground for an existing one. */
export class TerrainFactory {
  /**
   * The options made safe: a listed size and detail, and 1 to MAX blocks a side, MAX_NEW_TERRAIN_CHUNKS in all.
   *
   * @param o The raw terrain options.
   * @returns {NewTerrainOptions} The clamped and validated terrain options.
   */
  static clampOptions(o: NewTerrainOptions): NewTerrainOptions {
    const nearest = (list: number[], v: number) => list.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
    const side = (v: number) => Math.min(Math.max(Math.round(Number.isFinite(v) ? v : 1), 1), MAX_NEW_TERRAIN_SIDE);
    let chunksX = side(o.chunksX), chunksZ = side(o.chunksZ);
    // Too many in all: the depth gives way first.
    if (chunksX * chunksZ > MAX_NEW_TERRAIN_CHUNKS) chunksZ = Math.max(1, Math.floor(MAX_NEW_TERRAIN_CHUNKS / chunksX));
    return {
      chunkSize: nearest(NEW_TERRAIN_CHUNK_SIZES, o.chunkSize),
      resolution: nearest(NEW_TERRAIN_RESOLUTIONS, o.resolution),
      chunksX,
      chunksZ,
    };
  }

  /**
   * A flat grid of chunksX × chunksZ blocks.
   *
   * @param options The desired configuration for the new terrain.
   * @returns {TerrainGrid} The newly created terrain grid.
   */
  static flatGrid(options: NewTerrainOptions): TerrainGrid {
    const o = TerrainFactory.clampOptions(options);
    const grid = new TerrainGrid({
      ...DEFAULT_TERRAIN_SETTINGS,
      size: o.chunkSize,
      resolution: o.resolution,
      splatResolution: Math.min(Math.max(o.resolution, 64), 256),
    });
    for (let cz = 0; cz < o.chunksZ; cz++) {
      for (let cx = 0; cx < o.chunksX; cx++) grid.add(cx, cz);
    }
    return grid;
  }

  /**
   * A terrain entity: one flat block, or the blocks of a heightmap.
   *
   * @param gl The WebGL2 rendering context.
   * @param name The name to assign to the entity.
   * @param grid Optional TerrainGrid if the terrain is derived from a heightmap.
   * @returns {SceneEntity} The created terrain entity.
   */
  static createEntity(gl: WebGL2RenderingContext, name: string, grid?: TerrainGrid): SceneEntity {
    const entity = SceneEntity.instanciate(name);
    const terrain = new TerrainBehaviour(gl, grid ? grid.settings : undefined);
    if (grid) terrain.grid = grid;
    entity.addBehaviour(terrain);
    return entity;
  }

  /**
   * A new flat terrain, whose first layer is a grid with its metres: it is changed for grass or another once the scene has a shape.
   *
   * @param gl The WebGL2 rendering context.
   * @param name The name to assign to the entity.
   * @param options Its blocks.
   */
  static createFlat(gl: WebGL2RenderingContext, name: string, options: NewTerrainOptions): SceneEntity {
    const entity = TerrainFactory.createEntity(gl, name, TerrainFactory.flatGrid(options)), material = entity.getBehaviour(TerrainBehaviour)!.material;
    material.layers[0] = TerrainLayers.make(tr('label.grid_layer'), 'grid', { tiling: MEASURE_GRID_METRES });
    return entity;
  }

  /**
   * Replaces a terrain's blocks with a heightmap's. The caves go
   * with the old ground; the layers, painting rules and plants stay.
   *
   * @param terrain The TerrainBehaviour instance whose terrain is to be replaced.
   * @param grid The new TerrainGrid derived from the heightmap.
   */
  static rebuild(terrain: TerrainBehaviour, grid: TerrainGrid): void {
    terrain.caves = [];
    terrain.replaceGrid(grid);
    terrain.applyLod();
  }
}

