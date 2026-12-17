import { TexturePixels } from '../textures/texture-noise';
import { ModelSource } from './model-reader';
import { PixelResizer } from '../textures/pixel-resizer';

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
  /** By `ModelAtlas.cellKey(model, material)`. */
  cells: Map<string, AtlasCell>;
}

/** Packs the images of models' materials into one atlas. */
export class ModelAtlas {
  /**
   * The key of a material's cell.
   * @param model Index of the model in the list given to the layout.
   * @param material The material's index in that model.
   */
  static cellKey(model: number, material: number): string {
    return `${model}:${material}`;
  }

  /**
   * Lays out the atlas of some models (the variants of a prop, in order).
   * @param models The models.
   * @returns The layout.
   */
  static layout(models: readonly ModelSource[]): AtlasLayout {
    const used: { key: string; image?: TexturePixels }[] = [];
    models.forEach((m, i) => {
      const materials = new Set(m.parts.map((p) => p.material));
      for (const k of [...materials].sort((a, b) => a - b)) used.push({ key: ModelAtlas.cellKey(i, k), image: m.materials[k]?.image });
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
    const size = Math.min(CELL_MAX, ModelAtlas.floorPow2(ATLAS_MAX / cols), ModelAtlas.ceilPow2(biggest));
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
  static uv(layout: AtlasLayout, cell: AtlasCell | undefined, u: number, v: number): [number, number] {
    if (layout.single) return [u, v];
    if (!cell) return [0, 0];
    const inner = Math.max(cell.size - PAD * 2, 1);
    return [(cell.x + PAD + ModelAtlas.clamp01(u) * inner) / layout.width, (cell.y + PAD + ModelAtlas.clamp01(v) * inner) / layout.height];
  }

  /**
   * Whether a model's uvs go outside 0…1 in a material that the atlas clamps.
   * @param layout The layout.
   * @param model The model.
   */
  static clampsUvs(layout: AtlasLayout, model: ModelSource): boolean {
    if (layout.single) return false;
    return model.parts.some((p) => !!model.materials[p.material]?.image && p.mesh.uvs.some((x) => x < -0.001 || x > 1.001));
  }

  /**
   * The atlas's pixels.
   * @param layout The layout.
   * @param models The same models, in the same order.
   * @returns RGBA pixels.
   */
  static pixels(layout: AtlasLayout, models: readonly ModelSource[]): TexturePixels {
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
      const scaled = m.image ? PixelResizer.fit(m.image, cell.size, cell.size) : null;
      const [r, g, b, a] = m.color.map((c) => Math.round(ModelAtlas.clamp01(c) * 255));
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

  private static clamp01(x: number): number {
    return Math.min(Math.max(x, 0), 1);
  }

  private static floorPow2(x: number): number {
    return 2 ** Math.floor(Math.log2(Math.max(x, 1)));
  }

  private static ceilPow2(x: number): number {
    return 2 ** Math.ceil(Math.log2(Math.max(x, 1)));
  }
}

