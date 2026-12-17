/**
 * .prop documents: a prop's recipe in the editor-document envelope. Reading
 * checks every field, so a hand-edited or damaged file gives a usable recipe
 * or a clear error, never a crash in the bake.
 */
import { kindOfType } from '@editor/components/asset-explorer/asset-kinds';
import { readDocument, writeDocument } from '@editor/assets/editor-document';
import { MAX_LEVELS, MAX_VARIANTS } from './bake/bake';
import { PropGenerators } from './generators/registry';
import {
  DEFAULT_BRANCH, DEFAULT_GRASS_RECIPE, DEFAULT_FOLIAGE, DEFAULT_LEAVES, DEFAULT_MODEL_RECIPE, DEFAULT_ROCK_RECIPE, DEFAULT_TREE_RECIPE, DEFAULT_TRUNK, GeneratorId,
  GeneratorRecipes, GrassRecipe, ModelRecipe, PROP_CATEGORIES, PropCategory, PartTextures, Foliage, LEAF_FORMS, LEAF_LAYOUTS, PropCollisionKind, PropDocument, PropMaterial, RockRecipe,
  TEXTURE_SIZES, TreeCurve, TreeNode, TreeRecipe, WHOLE_PART, newProp,
} from './prop-types';

const FORMAT = kindOfType('prop').document!;
const COLLISIONS: PropCollisionKind[] = ['none', 'trunk', 'sphere'];

const num = (v: unknown, fallback: number, min = -Infinity, max = Infinity): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(Math.max(v, min), max) : fallback;
const color = (v: unknown, fallback: string): string => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback);

function readRock(raw: any): RockRecipe {
  const d = DEFAULT_ROCK_RECIPE;
  return {
    detail: Math.round(num(raw?.detail, d.detail, 1, 3)),
    lumps: num(raw?.lumps, d.lumps, 0, 0.5),
    chips: num(raw?.chips, d.chips, 0, 0.3),
    flatBottom: num(raw?.flatBottom, d.flatBottom, 0, 1),
    faceted: typeof raw?.faceted === 'boolean' ? raw.faceted : d.faceted,
    squash: num(raw?.squash, d.squash, 0.2, 2),
    stretch: num(raw?.stretch, d.stretch, 1, 2.5),
    color: color(raw?.color, d.color),
    darkColor: color(raw?.darkColor, d.darkColor),
    moss: num(raw?.moss, d.moss, 0, 1),
    mossColor: color(raw?.mossColor, d.mossColor),
  };
}

function readGrass(raw: any): GrassRecipe {
  const d = DEFAULT_GRASS_RECIPE;
  return {
    blades: Math.round(num(raw?.blades, d.blades, 1, 24)),
    segments: Math.round(num(raw?.segments, d.segments, 2, 6)),
    spread: num(raw?.spread, d.spread, 0, 1),
    lean: num(raw?.lean, d.lean, 0, 1.5),
    droop: num(raw?.droop, d.droop, 0, 1),
    bladeWidth: num(raw?.bladeWidth, d.bladeWidth, 0.02, 0.4),
    heightVariation: num(raw?.heightVariation, d.heightVariation, 0, 1),
    width: num(raw?.width, d.width, 0.1, 3),
    color: color(raw?.color, d.color),
    tipShade: num(raw?.tipShade, d.tipShade, 0, 1),
    tipColor: color(raw?.tipColor, d.tipColor),
    tipAmount: num(raw?.tipAmount, d.tipAmount, 0, 1),
  };
}

function readModel(raw: any): ModelRecipe {
  const d = DEFAULT_MODEL_RECIPE;
  const models = Array.isArray(raw?.models)
    ? raw.models.filter((m: unknown): m is string => typeof m === 'string' && !!m).slice(0, MAX_VARIANTS)
    : [];
  return {
    models,
    reduction: num(raw?.reduction, d.reduction, 0.1, 0.8),
    doubleSided: typeof raw?.doubleSided === 'boolean' ? raw.doubleSided : d.doubleSided,
  };
}

/** The most functions a tree stack may have. */
export const MAX_TREE_NODES = 8;

function readCurve(raw: unknown, fallback: TreeCurve): TreeCurve {
  if (!Array.isArray(raw)) return fallback.map((p) => [...p] as [number, number]);
  const points = raw
    .filter((p): p is [number, number] => Array.isArray(p) && typeof p[0] === 'number' && typeof p[1] === 'number')
    .map(([x, y]) => [num(x, 0, 0, 1), num(y, 0, 0, 1)] as [number, number])
    .sort((a, b) => a[0] - b[0])
    .slice(0, 16);
  return points.length >= 2 ? points : fallback.map((p) => [...p] as [number, number]);
}

function readNode(raw: any): TreeNode | null {
  if (raw?.kind === 'trunk') {
    const d = DEFAULT_TRUNK;
    return {
      kind: 'trunk',
      radius: num(raw.radius, d.radius, 0.005, 0.15),
      radiusCurve: readCurve(raw.radiusCurve, d.radiusCurve),
      randomness: num(raw.randomness, d.randomness, 0, 1),
      upAttraction: num(raw.upAttraction, d.upAttraction, 0, 1),
      flare: num(raw.flare, d.flare, 0, 2),
      rootHeight: num(raw.rootHeight, d.rootHeight, 0, 0.4),
      flareCount: Math.round(num(raw.flareCount, d.flareCount, 0, 12)),
    };
  }
  if (raw?.kind === 'branch') {
    const d = DEFAULT_BRANCH;
    return {
      kind: 'branch',
      count: Math.round(num(raw.count, d.count, 0, 60)),
      start: num(raw.start, d.start, 0, 1),
      end: num(raw.end, d.end, 0, 1),
      length: num(raw.length, d.length, 0.02, 1.5),
      lengthCurve: readCurve(raw.lengthCurve, d.lengthCurve),
      angle: num(raw.angle, d.angle, 0, 150),
      radius: num(raw.radius, d.radius, 0.05, 1),
      randomness: num(raw.randomness, d.randomness, 0, 1),
      gravity: num(raw.gravity, d.gravity, -1, 1),
      spin: num(raw.spin, d.spin, 0, 360),
    };
  }
  if (raw?.kind === 'leaf') {
    const d = DEFAULT_LEAVES;
    return {
      kind: 'leaf',
      count: Math.round(num(raw.count, d.count, 0, 60)),
      start: num(raw.start, d.start, 0, 1),
      size: num(raw.size, d.size, 0.005, 0.5),
    };
  }
  return null;
}

const oneOf = <T extends string>(v: unknown, list: readonly T[], otherwise: T): T => (list.includes(v as T) ? (v as T) : otherwise);

function readFoliage(raw: any): Foliage {
  const d = DEFAULT_FOLIAGE;
  return {
    onClumps: raw?.onClumps === true,
    form: oneOf(raw?.form, LEAF_FORMS, d.form),
    layout: oneOf(raw?.layout, LEAF_LAYOUTS, d.layout),
    count: Math.round(num(raw?.count, d.count, 1, 80)),
    length: num(raw?.length, d.length, 0.04, 0.9),
    width: num(raw?.width, d.width, 0.3, 2.5),
    spread: num(raw?.spread, d.spread, 0, 1),
    lift: num(raw?.lift, d.lift, -90, 90),
    teeth: num(raw?.teeth, d.teeth, 0, 1),
    veins: num(raw?.veins, d.veins, 0, 1),
    variation: num(raw?.variation, d.variation, 0, 1),
    twig: num(raw?.twig, d.twig, 0, 1),
  };
}

function readTree(raw: any): TreeRecipe {
  const d = DEFAULT_TREE_RECIPE;
  const read = Array.isArray(raw?.nodes) ? raw.nodes.map(readNode).filter((n: TreeNode | null): n is TreeNode => !!n) : [];
  // One trunk, first; the rest after it.
  const rest = read.filter((n: TreeNode) => n.kind !== 'trunk').slice(0, MAX_TREE_NODES - 1);
  const trunk = read.find((n: TreeNode) => n.kind === 'trunk') ?? readNode(DEFAULT_TRUNK)!;
  const nodes = read.length ? [trunk, ...rest] : structuredClone(d.nodes);
  return {
    nodes,
    leafShape: raw?.leafShape === 'cards' ? 'cards' : 'clumps',
    foliage: readFoliage(raw?.foliage),
    barkColor: color(raw?.barkColor, d.barkColor),
    barkDark: color(raw?.barkDark, d.barkDark),
    leafColor: color(raw?.leafColor, d.leafColor),
    leafColor2: color(raw?.leafColor2, d.leafColor2),
  };
}

function readRecipe(generator: GeneratorId, raw: any): GeneratorRecipes[GeneratorId] {
  if (generator === 'grass') return readGrass(raw);
  if (generator === 'model') return readModel(raw);
  if (generator === 'tree') return readTree(raw);
  return readRock(raw);
}

/** The most parts a document may give images to (a model has one per material). */
const MAX_PARTS = 64;

function readPart(raw: any): PartTextures | null {
  const ref = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined);
  const albedo = ref(raw?.albedo), normal = ref(raw?.normal);
  if (!albedo && !normal) return null;
  return {
    ...(albedo && { albedo }),
    ...(normal && { normal }),
    strength: num(raw.strength, 1, 0, 2),
    flipGreen: raw.flipGreen === true,
    ...(typeof raw.repeat === 'number' && { repeat: Math.round(num(raw.repeat, 1, 1, 8)) }),
  };
}

function readMaterial(raw: any): PropMaterial {
  const given = raw?.parts && typeof raw.parts === 'object' && !Array.isArray(raw.parts) ? Object.entries(raw.parts).slice(0, MAX_PARTS) : [];
  const parts = Object.fromEntries(given.map(([id, p]) => [id, readPart(p)]).filter((e): e is [string, PartTextures] => !!e[1]));
  // Before parts had textures, one image could cover the whole prop.
  const old = raw?.albedo;
  if (old?.source === 'png' && typeof old.asset === 'string' && old.asset && !parts[WHOLE_PART]) {
    parts[WHOLE_PART] = { albedo: old.asset, strength: 1, flipGreen: false };
  }
  return { parts, size: TEXTURE_SIZES.includes(raw?.size) ? raw.size : 512 };
}

/**
 * A prop from untrusted data.
 * @param raw Parsed JSON.
 * @returns The prop, every field checked.
 */
export function propFrom(raw: any): PropDocument {
  const category: PropCategory = PROP_CATEGORIES.includes(raw?.category) ? raw.category : 'stone';
  const d = newProp(category);
  const levels = Math.round(num(raw?.lod?.levels, d.lod.levels, 1, MAX_LEVELS));
  const distances = Array.isArray(raw?.lod?.distances)
    ? raw.lod.distances.slice(0, levels - 1).map((x: unknown, i: number) => num(x, d.lod.distances[i] ?? 40, 1, 5000))
    : d.lod.distances.slice(0, levels - 1);
  // The generator must be one the category can use; otherwise the category's own.
  const generator: GeneratorId = PropGenerators.for(category).includes(raw?.generator) ? raw.generator : d.generator;
  return {
    category,
    generator,
    recipe: readRecipe(generator, raw?.recipe),
    seed: Math.round(num(raw?.seed, d.seed, 0, 1e9)),
    variants: Math.round(num(raw?.variants, d.variants, 1, MAX_VARIANTS)),
    material: readMaterial(raw?.material),
    collision: {
      kind: COLLISIONS.includes(raw?.collision?.kind) ? raw.collision.kind : d.collision.kind,
      minSize: num(raw?.collision?.minSize, d.collision.minSize, 0, 1000),
    },
    lod: { levels, distances },
    shadows: typeof raw?.shadows === 'boolean' ? raw.shadows : d.shadows,
  };
}

/**
 * The text of a .prop file.
 * @param prop The prop.
 * @returns JSON.
 */
export function writeProp(prop: PropDocument): string {
  return writeDocument(FORMAT, prop);
}

/**
 * Reads a .prop file.
 * @param text Its text.
 * @returns The prop.
 * @throws DocumentError when it is not a prop document this editor can read.
 */
export function readProp(text: string): PropDocument {
  return propFrom(readDocument(text, FORMAT).data);
}

/**
 * The baked file's name beside a prop: "Boulder.prop" → "Boulder.prop.bin".
 * @param propFile The .prop file name.
 */
export function bakedNameFor(propFile: string): string {
  return `${propFile}.bin`;
}
