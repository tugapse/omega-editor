/**
 * The model generator: model files of the project (FBX, GLB, COLLADA), one per
 * variant. Every model is stood on the ground and centred, and all of them
 * are scaled by one factor so the widest is 1 across (they keep their sizes
 * relative to each other). Far levels of detail are simplified, and the
 * materials' images are packed into one albedo atlas.
 */
import { RawMesh, ExtraFn } from '../bake/mesh-bake';
import { VERTEX_FLOATS, BakedMesh } from '../format/prop-vertices';
import { AtlasLayout, ModelAtlas } from '../models/model-atlas';
import { ModelSource, ModelSources } from '../models/model-reader';
import { ModelRecipe, PropCategory } from '../prop-types';
import { TexturePart, TextureParts } from '../textures/texture-parts';
import { TexturePixels, TextureNoise } from '../textures/texture-noise';
import { GeometryRequest, PropGenerator } from './generator';
import { MeshSimplifier } from '../models/mesh-simplifier';

/** A simplified level keeps at least this many triangles per material. */
const MIN_TRIANGLES = 12;

/** Where a model goes: its offset to the middle of the ground and the shared scale. */
interface Placement {
  offset: [number, number, number];
  scale: number;
}

/** Makes props from the project's model files. */
export class ModelGenerator implements PropGenerator<'model'> {
  readonly id = 'model' as const;
  readonly categories: readonly PropCategory[] = ['tree', 'grass', 'stone', 'rock'];

  doubleSided(recipe: ModelRecipe): boolean {
    return recipe.doubleSided;
  }

  variants(recipe: ModelRecipe): number {
    return Math.max(1, recipe.models.length);
  }

  extra(_recipe: ModelRecipe, request: GeometryRequest, mesh: RawMesh): ExtraFn {
    const height = this.topOf(mesh);
    const seed = request.seed + request.variant * 31;
    // Sways more the higher it is (the engine uses it only for categories with wind);
    // the phase changes across the crown so it does not move as one block.
    return (p) => {
      const up = p[1] / height;
      const ao = 0.6 + 0.4 * this.smooth(up / 0.6);
      return { tint: 0.5, windLevel: up * up, windPhase: TextureNoise.hash(Math.floor(p[0] * 4), Math.floor(p[2] * 4), seed), ao };
    };
  }

  texture(recipe: ModelRecipe, _seed: number, sources: ModelSources): TexturePixels {
    const models = ModelGenerator.models(recipe, sources);
    const layout = ModelAtlas.layout(models);
    return layout.cells.size ? ModelAtlas.pixels(layout, models) : this.blank();
  }

  parts(recipe: ModelRecipe, sources: ModelSources): TexturePart[] {
    const models = ModelGenerator.models(recipe, sources);
    const layout = ModelAtlas.layout(models);
    const out: TexturePart[] = [];
    models.forEach((m, i) => {
      for (const k of [...new Set(m.parts.map((p) => p.material))].sort((a, b) => a - b)) {
        const cell = layout.cells.get(ModelAtlas.cellKey(i, k));
        if (!cell) continue;
        const { width: w, height: h } = layout;
        out.push({
          id: TextureParts.modelPartId(m.ref, k), label: `${models.length > 1 ? `${i + 1} · ` : ''}${m.materials[k]?.name || `#${k + 1}`}`,
          rect: layout.single ? [0, 0, 1, 1] : [cell.x / w, cell.y / h, (cell.x + cell.size) / w, (cell.y + cell.size) / h],
          upright: false, repeat: 'none', defaultRepeat: 1, holes: true,
        });
      }
    });
    return out;
  }

  rooting(_recipe: ModelRecipe, height: number, meshes: BakedMesh[]): { trunk: number; sink: number } {
    // The trunk: the widest point near the ground.
    let trunk = 0;
    for (const m of meshes) {
      for (let o = 0; o < m.vertices.length; o += VERTEX_FLOATS) {
        if (m.vertices[o + 1] <= height * 0.08) trunk = Math.max(trunk, Math.hypot(m.vertices[o], m.vertices[o + 2]));
      }
    }
    return { trunk, sink: height * 0.03 };
  }

  /**
   * One variant at one level: the model's parts placed, simplified for the
   * level and with their uvs in the atlas, as one mesh.
   */
  geometry(recipe: ModelRecipe, request: GeometryRequest): RawMesh {
    const models = ModelGenerator.models(recipe, request.sources);
    const model = models[request.variant];
    const out: RawMesh = { positions: [], normals: [], uvs: [], indices: [] };
    if (!model?.parts.length) return out;
    const { offset, scale } = this.placements(models)[request.variant];
    const layout: AtlasLayout | null = request.generatedAtlas ? ModelAtlas.layout(models) : null;
    const keep = Math.pow(Math.min(Math.max(recipe.reduction, 0.05), 1), request.lod);
    for (const part of model.parts) {
      const triangles = part.mesh.indices.length / 3;
      const mesh = request.lod === 0 ? part.mesh : MeshSimplifier.simplify(part.mesh, Math.max(MIN_TRIANGLES, Math.round(triangles * keep)));
      const cell = layout?.cells.get(ModelAtlas.cellKey(request.variant, part.material));
      const first = out.positions.length / 3;
      for (let i = 0; i < mesh.positions.length; i += 3) {
        out.positions.push(
          (mesh.positions[i] + offset[0]) * scale,
          (mesh.positions[i + 1] + offset[1]) * scale,
          (mesh.positions[i + 2] + offset[2]) * scale,
        );
        out.normals.push(mesh.normals[i], mesh.normals[i + 1], mesh.normals[i + 2]);
      }
      for (let i = 0; i < mesh.uvs.length; i += 2) {
        // A provided image covers the model with its own uvs.
        const uv = layout ? ModelAtlas.uv(layout, cell, mesh.uvs[i], mesh.uvs[i + 1]) : [mesh.uvs[i], mesh.uvs[i + 1]];
        out.uvs.push(uv[0], uv[1]);
      }
      for (const i of mesh.indices) out.indices.push(first + i);
    }
    return out;
  }

  /**
   * The recipe's models in order, loaded or empty.
   * @param recipe The recipe.
   * @param sources Loaded models.
   */
  static models(recipe: ModelRecipe, sources: ModelSources): ModelSource[] {
    return recipe.models.map((ref) => sources.get(ref) ?? ModelGenerator.empty(ref));
  }

  /**
   * How each model is placed: centred on x/z, its bottom at y = 0, all scaled so
   * the widest is 1 across.
   * @param models The models.
   */
  private placements(models: readonly ModelSource[]): Placement[] {
    let widest = 0;
    const offsets = models.map((m) => {
      const min = [Infinity, Infinity, Infinity];
      const max = [-Infinity, -Infinity, -Infinity];
      for (const p of m.parts) {
        for (let i = 0; i < p.mesh.positions.length; i += 3) {
          for (let a = 0; a < 3; a++) {
            min[a] = Math.min(min[a], p.mesh.positions[i + a]);
            max[a] = Math.max(max[a], p.mesh.positions[i + a]);
          }
        }
      }
      if (!Number.isFinite(min[0])) return [0, 0, 0] as [number, number, number];
      widest = Math.max(widest, max[0] - min[0], max[2] - min[2]);
      return [-(min[0] + max[0]) / 2, -min[1], -(min[2] + max[2]) / 2] as [number, number, number];
    });
    const scale = widest > 0 ? 1 / widest : 1;
    return offsets.map((offset) => ({ offset, scale }));
  }

  /** The highest point of a mesh. */
  private topOf(mesh: RawMesh): number {
    let top = 0;
    for (let i = 1; i < mesh.positions.length; i += 3) top = Math.max(top, mesh.positions[i]);
    return top || 1;
  }

  private smooth(t: number): number {
    const x = Math.min(Math.max(t, 0), 1);
    return x * x * (3 - 2 * x);
  }

  /** An albedo when nothing is loaded: plain grey. */
  private blank(): TexturePixels {
    return { width: 4, height: 4, pixels: new Uint8ClampedArray(4 * 4 * 4).fill(200) };
  }

  /** A model not loaded (yet, or that could not be read): no geometry. */
  private static empty(ref: string): ModelSource {
    return { ref, parts: [], materials: [], missingImages: [] };
  }
}
