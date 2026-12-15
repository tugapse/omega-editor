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
import { decodeTiff } from '@editor/images/tiff/tiff-decoder';
import { isTiff } from '@editor/images/tiff/tiff-image';
import { toHeightmap } from '@editor/images/tiff/tiff-samples';
import { scoped } from '../../i18n/i18n';

const tr = scoped('editor.scene.terrain_factory');

/** A heightmap read from a file, with what the form needs to know about it. */
export interface LoadedHeightmap {
  map: Heightmap;
  /** 16 for .r16/.raw files and TIFFs of 16 bits or more; 8 for other images (a canvas gives 8 bits per channel). */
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
 *
 * @param map The heightmap data.
 * @param options The configuration options for terrain generation.
 * @returns {HeightmapTerrainPlan} The plan detailing terrain settings and chunk dimensions.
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
 *
 * @param loaded The loaded heightmap data.
 * @param options The configuration options for terrain generation.
 * @returns {TerrainGrid} The generated terrain grid.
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

/**
 * The options made safe: a listed size and detail, and 1 to MAX blocks a side, MAX_NEW_TERRAIN_CHUNKS in all.
 *
 * @param o The raw terrain options.
 * @returns {NewTerrainOptions} The clamped and validated terrain options.
 */
export function clampNewTerrain(o: NewTerrainOptions): NewTerrainOptions {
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
export function newTerrainGrid(options: NewTerrainOptions): TerrainGrid {
  const o = clampNewTerrain(options);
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
 *
 * @param terrain The TerrainBehaviour instance whose terrain is to be replaced.
 * @param grid The new TerrainGrid derived from the heightmap.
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

/**
 * Reads a .r16/.raw file (16-bit, square), a TIFF (up to 32 bits) or another
 * image (its red channel).
 *
 * @param file The File object selected by the user.
 * @returns {Promise<LoadedHeightmap>} A promise that resolves with the loaded heightmap data.
 * @throws {Error} If the file is too small.
 */
export async function loadHeightmapFile(file: File): Promise<LoadedHeightmap> {
  if (/\.(r16|raw)$/i.test(file.name)) {
    const map = rawToHeightmap(new Uint8Array(await file.arrayBuffer()));
    if (map.width < 2) throw new Error(tr('error.file_too_small'));
    return { map, bits: 16, fileName: file.name };
  }
  if (isTiff(file.name)) {
    const image = await decodeTiff(await file.arrayBuffer());
    if (Math.min(image.width, image.height) < 2) throw new Error(tr('error.file_too_small'));
    return { map: toHeightmap(image), bits: image.bits >= 16 ? 16 : 8, fileName: file.name };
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

/**
 * Opens the file picker for a heightmap; null when it is cancelled. Call it from a click.
 *
 * @returns {Promise<File | null>} A promise that resolves with the selected File object or null if cancelled.
 */
export function pickHeightmapFile(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.png,.jpg,.jpeg,.webp,.tif,.tiff,.r16,.raw';
    input.addEventListener('change', () => resolve(input.files?.[0] ?? null), { once: true });
    input.addEventListener('cancel', () => resolve(null), { once: true });
    input.click();
  });
}

/**
 * The heightmap each terrain was last made from in this session, so its
 * inspector can show the form again with it (not saved with the scene).
 * @type {WeakMap<TerrainBehaviour, { loaded: LoadedHeightmap; options: HeightmapTerrainOptions }>}
 */
export const heightmapSources = new WeakMap<TerrainBehaviour, { loaded: LoadedHeightmap; options: HeightmapTerrainOptions }>();