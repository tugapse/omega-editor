/**
 * One albedo for models with several materials: every material gets a cell of
 * an atlas (its image scaled into it, or its colour), and the uvs of its
 * triangles are moved into that cell. A single textured material keeps its
 * image and its uvs as they are (so uvs that repeat still repeat). Pure.
 */
import { TexturePixels } from '../textures/texture-noise';
import { ModelSource } from './model-source';

/** Largest atlas side, and largest cell side. */
export const ATLAS_MAX = 2048;
export const CELL_MAX = 512;
/** A cell for a plain colour needs no detail. */
const COLOUR_CELL = 16;
/** Texels kept clear at each cell's edge so neighbours do not bleed in when filtered. */
const PAD = 2;

/** A cell in pixels. */
export interface AtlasCell {
  x: number;
  y: number;
  size: number;
}

/** Where every material of a set of models goes. */
export interface AtlasLayout {
  width: number;
  height: number;
  /** True when the atlas is one material's image as it is: uvs are kept. */
  single: boolean;
  /** By `cellKey(model, material)`. */
  cells: Map<string, AtlasCell>;
}

/**
 * The key of a material's cell.
 * @param model Index of the model in the list given to the layout.
 * @param material The material's index in that model.
 */
export function cellKey(model: number, material: number): string {
  return `${model}:${material}`;
}

/**
 * Lays out the atlas of some models (the variants of a prop, in order).
 * @param models The models.
 * @returns The layout.
 */
export function atlasLayout(models: readonly ModelSource[]): AtlasLayout {
  const used: { key: string; image?: TexturePixels }[] = [];
  models.forEach((m, i) => {
    const materials = new Set(m.parts.map((p) => p.material));
    for (const k of [...materials].sort((a, b) => a - b)) used.push({ key: cellKey(i, k), image: m.materials[k]?.image });
  });
  const cells = new Map<string, AtlasCell>();
  if (used.length === 1 && used[0].image) {
    const { width, height } = used[0].image;
    cells.set(used[0].key, { x: 0, y: 0, size: Math.max(width, height) });
    return { width, height, single: true, cells };
  }
  if (!used.length) return { width: COLOUR_CELL, height: COLOUR_CELL, single: false, cells };
  const cols = Math.ceil(Math.sqrt(used.length));
  const rows = Math.ceil(used.length / cols);
  const biggest = Math.max(COLOUR_CELL, ...used.map((u) => (u.image ? Math.max(u.image.width, u.image.height) : 0)));
  const size = Math.min(CELL_MAX, floorPow2(ATLAS_MAX / cols), ceilPow2(biggest));
  used.forEach((u, i) => cells.set(u.key, { x: (i % cols) * size, y: Math.floor(i / cols) * size, size }));
  return { width: cols * size, height: rows * size, single: false, cells };
}

/**
 * Moves a uv into a material's cell. Uvs outside 0…1 are clamped (a repeating
 * texture cannot repeat inside an atlas).
 * @param layout The layout.
 * @param cell The material's cell.
 * @param u The uv.
 * @param v The uv.
 * @returns The uv in the atlas.
 */
export function atlasUv(layout: AtlasLayout, cell: AtlasCell | undefined, u: number, v: number): [number, number] {
  if (layout.single) return [u, v];
  if (!cell) return [0, 0];
  const inner = Math.max(cell.size - PAD * 2, 1);
  return [(cell.x + PAD + clamp01(u) * inner) / layout.width, (cell.y + PAD + clamp01(v) * inner) / layout.height];
}

/**
 * Whether a model's uvs go outside 0…1 in a material that the atlas clamps.
 * @param layout The layout.
 * @param model The model.
 */
export function clampsUvs(layout: AtlasLayout, model: ModelSource): boolean {
  if (layout.single) return false;
  return model.parts.some((p) => !!model.materials[p.material]?.image && p.mesh.uvs.some((x) => x < -0.001 || x > 1.001));
}

/**
 * The atlas's pixels.
 * @param layout The layout.
 * @param models The same models, in the same order.
 * @returns RGBA pixels.
 */
export function atlasPixels(layout: AtlasLayout, models: readonly ModelSource[]): TexturePixels {
  if (layout.single) {
    const [key] = [...layout.cells.keys()];
    const [model, material] = key.split(':').map(Number);
    return models[model].materials[material].image!;
  }
  const pixels = new Uint8ClampedArray(layout.width * layout.height * 4);
  for (const [key, cell] of layout.cells) {
    const [model, material] = key.split(':').map(Number);
    const m = models[model]?.materials[material];
    if (!m) continue;
    const scaled = m.image ? resizePixels(m.image, cell.size, cell.size) : null;
    const [r, g, b, a] = m.color.map((c) => Math.round(clamp01(c) * 255));
    for (let y = 0; y < cell.size; y++) {
      for (let x = 0; x < cell.size; x++) {
        const o = ((cell.y + y) * layout.width + cell.x + x) * 4;
        if (scaled) pixels.set(scaled.pixels.subarray((y * cell.size + x) * 4, (y * cell.size + x) * 4 + 4), o);
        else pixels.set([r, g, b, a], o);
      }
    }
  }
  return { width: layout.width, height: layout.height, pixels };
}

/**
 * Bilinear resize.
 * @param src The pixels.
 * @param width New width.
 * @param height New height.
 */
export function resizePixels(src: TexturePixels, width: number, height: number): TexturePixels {
  if (src.width === width && src.height === height) return src;
  const out = new Uint8ClampedArray(width * height * 4);
  const sx = src.width / width, sy = src.height / height;
  for (let y = 0; y < height; y++) {
    const fy = Math.min(Math.max((y + 0.5) * sy - 0.5, 0), src.height - 1);
    const y0 = Math.floor(fy), y1 = Math.min(y0 + 1, src.height - 1), ty = fy - y0;
    for (let x = 0; x < width; x++) {
      const fx = Math.min(Math.max((x + 0.5) * sx - 0.5, 0), src.width - 1);
      const x0 = Math.floor(fx), x1 = Math.min(x0 + 1, src.width - 1), tx = fx - x0;
      for (let c = 0; c < 4; c++) {
        const at = (px: number, py: number) => src.pixels[(py * src.width + px) * 4 + c];
        const top = at(x0, y0) * (1 - tx) + at(x1, y0) * tx;
        const bottom = at(x0, y1) * (1 - tx) + at(x1, y1) * tx;
        out[(y * width + x) * 4 + c] = top * (1 - ty) + bottom * ty;
      }
    }
  }
  return { width, height, pixels: out };
}

const clamp01 = (x: number): number => Math.min(Math.max(x, 0), 1);
const floorPow2 = (x: number): number => 2 ** Math.floor(Math.log2(Math.max(x, 1)));
const ceilPow2 = (x: number): number => 2 ** Math.ceil(Math.log2(Math.max(x, 1)));
