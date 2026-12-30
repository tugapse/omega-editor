/**
 * The bake: a .prop recipe into the meshes and header of its .prop.bin.
 * Pure: the textures arrive already encoded (PNG), so encoding stays with the
 * caller (it needs a canvas).
 */
import { PropBinInput, TextureInput } from '../format/prop-bin-writer';
import { BakedMesh, PropVertices } from '../format/prop-vertices';
import { PropGenerators } from '../generators/prop-generators';
import { GeometryRequest, TextureRequest } from '../generators/generator';
import { ModelSources } from '../models/model-reader';
import { PropCollision, PropDocument, PropFootprint, WHOLE_PART } from '../prop-types';
import { PropDefaults } from '../prop-defaults';
import { MeshBake } from './mesh-bake';

const NO_SOURCES: ModelSources = new Map();

/** Bounds of what a document may ask, so a hand-edited file cannot hang the editor. */
export const MAX_VARIANTS = 8;
export const MAX_LEVELS = 4;

/** The meshes of a prop and what the header says about them. */
export interface BakedGeometry {
  meshes: { variant: number; lod: number; mesh: BakedMesh }[];
  footprint: PropFootprint;
  collision: PropCollision;
}

/** A prop's encoded textures. */
export interface BakedTextures {
  albedo?: TextureInput;
  normal?: TextureInput;
  /** An image given to a part has transparent holes. */
  cutout?: boolean;
}

/** Triangle and vertex counts per level of detail, summed over the variants. */
export interface BakeStats {
  levels: { lod: number; triangles: number; vertices: number }[];
}

/** Bakes a prop: its recipe into meshes and what the header says about them. */
export class PropBake {
  /**
   * The geometry of a prop: every variant at every level of detail.
   * @param doc The recipe.
   * @param generatedAtlas Whether each part has its place in the texture (false: one image over the whole prop).
   * @param sources Model files the recipe uses, already loaded.
   * @returns The meshes, footprint and collision.
   */
  static geometry(doc: PropDocument, generatedAtlas = !doc.material.parts[WHOLE_PART]?.albedo, sources: ModelSources = NO_SOURCES): BakedGeometry {
    const generator = PropGenerators.get(doc.generator);
    const variants = PropBake.variantCount(doc);
    const levels = PropBake.clampInt(doc.lod.levels, 1, MAX_LEVELS);
    const meshes: BakedGeometry['meshes'] = [];
    for (let variant = 0; variant < variants; variant++) {
      for (let lod = 0; lod < levels; lod++) {
        const request: GeometryRequest = { seed: doc.seed, variant, variants, lod, generatedAtlas, sources };
        const raw = generator.geometry(doc.recipe as never, request);
        meshes.push({ variant, lod, mesh: MeshBake.bake(raw, generator.extra(doc.recipe as never, request, raw)) });
      }
    }
    const finest = meshes.filter((m) => m.lod === 0).map((m) => m.mesh);
    const { height, radius } = MeshBake.bounds(finest);
    const { trunk, sink } = generator.rooting(doc.recipe as never, height, finest, doc.seed);
    const footprint: PropFootprint = { height: PropBake.round(height), radius: PropBake.round(radius), trunk: PropBake.round(trunk), sink: PropBake.round(sink) };
    const kind = doc.collision.kind;
    const collision: PropCollision = {
      kind,
      radius: PropBake.round(kind === 'sphere' ? Math.min(radius, height / 2) : kind === 'trunk' ? trunk : 0),
      minSize: Math.max(0, doc.collision.minSize),
    };
    return { meshes, footprint, collision };
  }

  /**
   * Everything the writer needs, from the baked geometry and the encoded textures.
   * @param doc The recipe.
   * @param geometry Its baked geometry.
   * @param textures The PNGs, and whether the images given have holes to cut out.
   * @returns The writer's input.
   */
  static binInput(doc: PropDocument, geometry: BakedGeometry, textures: BakedTextures = {}): PropBinInput {
    const levels = PropBake.clampInt(doc.lod.levels, 1, MAX_LEVELS);
    const lod: number[] = [];
    for (let i = 1; i < levels; i++) {
      const d = doc.lod.distances[i - 1];
      lod.push(Number.isFinite(d) ? Math.max(d, lod[i - 2] ?? 0) : (lod[i - 2] ?? 20) * 2);
    }
    return {
      category: doc.category,
      footprint: geometry.footprint,
      collision: geometry.collision,
      wind: PropDefaults.wind(doc.category),
      shadows: doc.shadows,
      doubleSided: PropGenerators.get(doc.generator).doubleSided(doc.recipe as never),
      alphaCutoff: PropBake.alphaCutoff(doc, !!textures.cutout),
      repeatsUp: !!PropGenerators.get(doc.generator).repeatsUp,
      metres: PropGenerators.get(doc.generator).metres?.(doc.recipe as never),
      tint: PropGenerators.get(doc.generator).tint?.(doc.recipe as never),
      lod,
      meshes: geometry.meshes,
      textures: { ...(textures.albedo && { albedo: textures.albedo }), ...(textures.normal && { normal: textures.normal }) },
    };
  }

  /**
   * Alpha below which a prop's texels are not drawn: the generator's own, or
   * half when an image given to a part has holes.
   * @param doc The recipe.
   * @param cutout Whether such an image has holes.
   * @returns The cutoff; 0: opaque.
   */
  static alphaCutoff(doc: PropDocument, cutout: boolean): number {
    return PropGenerators.get(doc.generator).alphaCutoff?.(doc.recipe as never) || (cutout ? 0.5 : 0);
  }

  /**
   * How a prop's textures are asked for when it is baked.
   * @param doc The recipe.
   */
  static textureRequest(doc: PropDocument): TextureRequest {
    const variants = PropBake.variantCount(doc);
    return { variants, size: PropGenerators.get(doc.generator).textureSize?.(doc.recipe as never, variants) ?? 0 };
  }

  /**
   * How many variants a prop bakes: the recipe's own count when its generator
   * decides it (one per model), otherwise the document's.
   * @param doc The recipe.
   */
  static variantCount(doc: PropDocument): number {
    const own = PropGenerators.get(doc.generator).variants?.(doc.recipe as never);
    return PropBake.clampInt(own ?? doc.variants, 1, MAX_VARIANTS);
  }

  /**
   * Triangles and vertices per level of detail.
   * @param geometry The baked geometry.
   * @returns The stats.
   */
  static stats(geometry: BakedGeometry): BakeStats {
    const by = new Map<number, { lod: number; triangles: number; vertices: number }>();
    for (const m of geometry.meshes) {
      const s = by.get(m.lod) ?? { lod: m.lod, triangles: 0, vertices: 0 };
      s.triangles += m.mesh.indices.length / 3;
      s.vertices += PropVertices.count(m.mesh);
      by.set(m.lod, s);
    }
    return { levels: [...by.values()].sort((a, b) => a.lod - b.lod) };
  }

  private static clampInt(v: number, min: number, max: number): number {
    return Math.min(Math.max(Math.round(Number.isFinite(v) ? v : min), min), max);
  }

  private static round(v: number): number {
    return Math.round(v * 10000) / 10000;
  }
}

