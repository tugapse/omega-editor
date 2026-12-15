/**
 * .prop documents: a prop's recipe in the editor-document envelope. Reading
 * checks every field, so a hand-edited or damaged file gives a usable recipe
 * or a clear error, never a crash in the bake.
 */
import { kindOfType } from '@editor/components/asset-explorer/asset-kinds';
import { readDocument, writeDocument } from '@editor/assets/editor-document';
import { MAX_LEVELS, MAX_VARIANTS } from './bake/bake';
import { generatorsFor } from './generators/registry';
import {
  DEFAULT_GRASS_RECIPE, DEFAULT_MODEL_RECIPE, DEFAULT_ROCK_RECIPE, GeneratorId, GeneratorRecipes, GrassRecipe, ModelRecipe, PROP_CATEGORIES,
  PropCategory, PropCollisionKind, PropDocument, PropMaterialSource, RockRecipe, newProp,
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

function readRecipe(generator: GeneratorId, raw: any): GeneratorRecipes[GeneratorId] {
  if (generator === 'grass') return readGrass(raw);
  if (generator === 'model') return readModel(raw);
  return readRock(raw);
}

function readAlbedo(raw: any): PropMaterialSource {
  return raw?.source === 'png' && typeof raw.asset === 'string' && raw.asset ? { source: 'png', asset: raw.asset } : { source: 'generated' };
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
  const generator: GeneratorId = generatorsFor(category).includes(raw?.generator) ? raw.generator : d.generator;
  return {
    category,
    generator,
    recipe: readRecipe(generator, raw?.recipe),
    seed: Math.round(num(raw?.seed, d.seed, 0, 1e9)),
    variants: Math.round(num(raw?.variants, d.variants, 1, MAX_VARIANTS)),
    material: { albedo: readAlbedo(raw?.material?.albedo) },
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
