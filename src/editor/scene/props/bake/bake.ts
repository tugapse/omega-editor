/**
 * The bake: a .prop recipe into the meshes and header of its .prop.bin.
 * Pure: the albedo arrives already encoded (PNG), so encoding stays with the
 * caller (it needs a canvas).
 */
import { PropBinInput, TextureInput } from '../format/prop-bin-writer';
import { BakedMesh, vertexCount } from '../format/prop-vertex';
import { generatorOf } from '../generators/registry';
import { GeometryRequest } from '../generators/generator';
import { PropCollision, PropDocument, PropFootprint, windOf } from '../prop-types';
import { bakeMesh, boundsOf } from './mesh-bake';

/** Bounds of what a document may ask, so a hand-edited file cannot hang the editor. */
export const MAX_VARIANTS = 8;
export const MAX_LEVELS = 4;

/** The meshes of a prop and what the header says about them. */
export interface BakedGeometry {
  meshes: { variant: number; lod: number; mesh: BakedMesh }[];
  footprint: PropFootprint;
  collision: PropCollision;
}

/** Triangle and vertex counts per level of detail, summed over the variants. */
export interface BakeStats {
  levels: { lod: number; triangles: number; vertices: number }[];
}

/**
 * The geometry of a prop: every variant at every level of detail.
 * @param doc The recipe.
 * @param generatedAtlas Whether the albedo is the generated one (false: a provided PNG).
 * @returns The meshes, footprint and collision.
 */
export function bakeGeometry(doc: PropDocument, generatedAtlas = doc.material.albedo.source === 'generated'): BakedGeometry {
  const generator = generatorOf(doc.generator);
  const variants = clampInt(doc.variants, 1, MAX_VARIANTS);
  const levels = clampInt(doc.lod.levels, 1, MAX_LEVELS);
  const meshes: BakedGeometry['meshes'] = [];
  for (let variant = 0; variant < variants; variant++) {
    for (let lod = 0; lod < levels; lod++) {
      const request: GeometryRequest = { seed: doc.seed, variant, lod, generatedAtlas };
      const raw = generator.geometry(doc.recipe as never, request);
      meshes.push({ variant, lod, mesh: bakeMesh(raw, generator.extra(doc.recipe as never, request)) });
    }
  }
  const { height, radius } = boundsOf(meshes.filter((m) => m.lod === 0).map((m) => m.mesh));
  const { trunk, sink } = generator.rooting(doc.recipe as never, height);
  const footprint: PropFootprint = { height: round(height), radius: round(radius), trunk: round(trunk), sink: round(sink) };
  const kind = doc.collision.kind;
  const collision: PropCollision = {
    kind,
    radius: round(kind === 'sphere' ? Math.min(radius, height / 2) : kind === 'trunk' ? trunk : 0),
    minSize: Math.max(0, doc.collision.minSize),
  };
  return { meshes, footprint, collision };
}

/**
 * Everything the writer needs, from the baked geometry and the encoded albedo.
 * @param doc The recipe.
 * @param geometry Its baked geometry.
 * @param albedo The albedo PNG, or none.
 * @returns The writer's input.
 */
export function propBinInput(doc: PropDocument, geometry: BakedGeometry, albedo?: TextureInput): PropBinInput {
  const levels = clampInt(doc.lod.levels, 1, MAX_LEVELS);
  const lod: number[] = [];
  for (let i = 1; i < levels; i++) {
    const d = doc.lod.distances[i - 1];
    lod.push(Number.isFinite(d) ? Math.max(d, lod[i - 2] ?? 0) : (lod[i - 2] ?? 20) * 2);
  }
  return {
    category: doc.category,
    footprint: geometry.footprint,
    collision: geometry.collision,
    wind: windOf(doc.category),
    shadows: doc.shadows,
    doubleSided: generatorOf(doc.generator).doubleSided,
    lod,
    meshes: geometry.meshes,
    textures: albedo ? { albedo } : {},
  };
}

/**
 * Triangles and vertices per level of detail.
 * @param geometry The baked geometry.
 * @returns The stats.
 */
export function bakeStats(geometry: BakedGeometry): BakeStats {
  const by = new Map<number, { lod: number; triangles: number; vertices: number }>();
  for (const m of geometry.meshes) {
    const s = by.get(m.lod) ?? { lod: m.lod, triangles: 0, vertices: 0 };
    s.triangles += m.mesh.indices.length / 3;
    s.vertices += vertexCount(m.mesh);
    by.set(m.lod, s);
  }
  return { levels: [...by.values()].sort((a, b) => a.lod - b.lod) };
}

const clampInt = (v: number, min: number, max: number): number => Math.min(Math.max(Math.round(Number.isFinite(v) ? v : min), min), max);
const round = (v: number): number => Math.round(v * 10000) / 10000;
