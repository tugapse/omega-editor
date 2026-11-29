import {
  DEFAULT_TERRAIN_SETTINGS,
  Heightmap,
  importHeightmap,
  rawToHeightmap,
  rgbaToHeightmap,
  SceneEntity,
  smoothHeightmap,
  TerrainBehaviour,
  TerrainGrid,
  TerrainSettings,
} from 'omega-game-engine';

/** A heightmap read from a file, with what the form needs to know about it. */
export interface LoadedHeightmap {
  map: Heightmap;
  /** 16 for .r16/.raw files; 8 for images (a canvas gives 8 bits per channel). */
  bits: 8 | 16;
  fileName: string;
}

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

/** Defaults for a map: a metre per pixel, 0 to 100 m high, smoothed when 8-bit. */
export function defaultHeightmapOptions(loaded: LoadedHeightmap): HeightmapTerrainOptions {
  return { width: Math.max(loaded.map.width - 1, 16), minHeight: 0, maxHeight: 100, smooth: loaded.bits === 8 };
}

/**
 * Blocks of about a pixel per vertex (resolution 128, or 256 for large
 * images), at most MAX_HEIGHTMAP_CHUNKS of them. The blocks are square, so
 * the depth follows the image's proportions in whole blocks.
 */
export function planHeightmapTerrain(map: Heightmap, options: HeightmapTerrainOptions): HeightmapTerrainPlan {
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
 */
export function heightmapGrid(loaded: LoadedHeightmap, options: HeightmapTerrainOptions): TerrainGrid {
  const plan = planHeightmapTerrain(loaded.map, options);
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

/** A terrain entity: one flat block, or the blocks of a heightmap. */
export function createTerrainEntity(gl: WebGL2RenderingContext, name: string, grid?: TerrainGrid): SceneEntity {
  const entity = SceneEntity.instanciate(name);
  const terrain = new TerrainBehaviour(gl, grid ? grid.settings : undefined);
  if (grid) terrain.grid = grid;
  entity.addBehaviour(terrain);
  return entity;
}

/**
 * Replaces a terrain's blocks with a heightmap's. The caves and the undo
 * history go with the old ground; the layers, painting rules and plants stay.
 */
export function rebuildTerrain(terrain: TerrainBehaviour, grid: TerrainGrid): void {
  for (const c of terrain.grid.all()) terrain.grid.remove(c.cx, c.cz);
  terrain.sync();
  terrain.caves = [];
  terrain.history.clear();
  terrain.grid = grid;
  terrain.sync();
  terrain.applyLod();
}

/** Reads a .r16/.raw file (16-bit, square) or an image (its red channel). */
export async function loadHeightmapFile(file: File): Promise<LoadedHeightmap> {
  if (/\.(r16|raw)$/i.test(file.name)) {
    const map = rawToHeightmap(new Uint8Array(await file.arrayBuffer()));
    if (map.width < 2) throw new Error('O ficheiro não tem alturas suficientes.');
    return { map, bits: 16, fileName: file.name };
  }
  const bitmap = await createImageBitmap(file);
  const c = document.createElement('canvas');
  c.width = bitmap.width;
  c.height = bitmap.height;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  const map = rgbaToHeightmap(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
  return { map, bits: 8, fileName: file.name };
}

/** Opens the file picker for a heightmap; null when it is cancelled. Call it from a click. */
export function pickHeightmapFile(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.png,.jpg,.jpeg,.webp,.r16,.raw';
    input.addEventListener('change', () => resolve(input.files?.[0] ?? null), { once: true });
    input.addEventListener('cancel', () => resolve(null), { once: true });
    input.click();
  });
}

/**
 * The heightmap each terrain was last made from in this session, so its
 * inspector can show the form again with it (not saved with the scene).
 */
export const heightmapSources = new WeakMap<TerrainBehaviour, { loaded: LoadedHeightmap; options: HeightmapTerrainOptions }>();
