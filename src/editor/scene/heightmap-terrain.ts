import { DEFAULT_TERRAIN_SETTINGS, Heightmap, importHeightmap, smoothHeightmap, TerrainGrid, TerrainBehaviour, TerrainSettings } from 'omega-game-engine';
import { LoadedHeightmap } from './heightmap-file.service';

/** How a heightmap becomes a terrain. */
export interface HeightmapTerrainOptions {
  /** The terrain's side along x (m); its depth along z keeps the image's proportions. */
  width: number;
  /** Heights the image's black and white become (m). */
  minHeight: number;
  maxHeight: number;
  /** Blurs the map a little first: the 256 greys of an 8-bit image show as terraces. */
  smooth: boolean;
}

/** The terrain a heightmap makes: its settings and its blocks. */
export interface HeightmapTerrainPlan {
  settings: TerrainSettings;
  chunksX: number;
  chunksZ: number;
}

/** Most blocks a terrain made from a heightmap gets; larger images are resampled. */
export const MAX_HEIGHTMAP_CHUNKS = 64;

/**
 * The heightmap each terrain was last made from in this session, so its
 * inspector can show the form again with it (not saved with the scene).
 * @type {WeakMap<TerrainBehaviour, { loaded: LoadedHeightmap; options: HeightmapTerrainOptions }>}
 */
export const heightmapSources = new WeakMap<TerrainBehaviour, { loaded: LoadedHeightmap; options: HeightmapTerrainOptions }>();

/** Plans and builds the blocks of a terrain from a heightmap. */
export class HeightmapTerrain {
  /** Defaults for a map: a metre per pixel, 0 to 100 m high, smoothed when 8-bit. */
  static defaults(loaded: LoadedHeightmap): HeightmapTerrainOptions {
    return { width: Math.max(loaded.map.width - 1, 16), minHeight: 0, maxHeight: 100, smooth: loaded.bits === 8 };
  }

  /**
   * Blocks of about a pixel per vertex (resolution 128, or 256 for large
   * images), at most MAX_HEIGHTMAP_CHUNKS of them. The blocks are square, so
   * the depth follows the image's proportions in whole blocks.
   *
   * @param map The heightmap data.
   * @param options The configuration options for terrain generation.
   * @returns {HeightmapTerrainPlan} The plan detailing terrain settings and chunk dimensions.
   */
  static plan(map: Heightmap, options: HeightmapTerrainOptions): HeightmapTerrainPlan {
    // Along z, as many blocks as keep the image's proportions best.
    const aspect = (map.height - 1) / Math.max(map.width - 1, 1);
    const blocks = (res: number) => {
      const x = Math.max(1, Math.round((map.width - 1) / res));
      return [x, Math.max(1, Math.round(x * aspect))];
    };
    let resolution = 128;
    let [chunksX, chunksZ] = blocks(resolution);
    if (chunksX * chunksZ > MAX_HEIGHTMAP_CHUNKS) {
      resolution = 256;
      [chunksX, chunksZ] = blocks(resolution);
    }
    if (chunksX * chunksZ > MAX_HEIGHTMAP_CHUNKS) {
      const k = Math.sqrt(MAX_HEIGHTMAP_CHUNKS / (chunksX * chunksZ));
      chunksX = Math.max(1, Math.floor(chunksX * k));
      chunksZ = Math.max(1, Math.floor(chunksZ * k));
    }
    const lo = Math.min(options.minHeight, options.maxHeight);
    const hi = Math.max(options.minHeight, options.maxHeight, lo + 1);
    return {
      settings: {
        ...DEFAULT_TERRAIN_SETTINGS,
        resolution,
        size: Math.max(options.width, 1) / chunksX,
        heightRange: [lo, hi],
      },
      chunksX,
      chunksZ,
    };
  }

  /**
   * A grid of blocks with the heightmap written over it (stretched to fit).
   * The saved height range is then widened, so the ground can still be raised
   * and dug with the brushes.
   *
   * @param loaded The loaded heightmap data.
   * @param options The configuration options for terrain generation.
   * @returns {TerrainGrid} The generated terrain grid.
   */
  static grid(loaded: LoadedHeightmap, options: HeightmapTerrainOptions): TerrainGrid {
    const plan = HeightmapTerrain.plan(loaded.map, options);
    const grid = new TerrainGrid(plan.settings);
    for (let cz = 0; cz < plan.chunksZ; cz++) {
      for (let cx = 0; cx < plan.chunksX; cx++) grid.add(cx, cz);
    }
    importHeightmap(grid, options.smooth ? smoothHeightmap(loaded.map) : loaded.map);
    const [lo, hi] = plan.settings.heightRange;
    const pad = Math.max(32, (hi - lo) * 0.25);
    grid.settings.heightRange = [lo - pad, hi + pad];
    return grid;
  }
}
