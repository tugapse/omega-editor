/**
 * Props: what the terrain instances (trees, grass, stones, rocks), made in the
 * editor. A prop is two files: the recipe (.prop, editor-only JSON) and the
 * baked result (.prop.bin), the only thing the game reads.
 *
 * Pure types and defaults: no Angular, no WebGL.
 */

/** The terrain channel a prop is placed by. */
export type PropCategory = 'tree' | 'grass' | 'stone' | 'rock';

export const PROP_CATEGORIES: readonly PropCategory[] = ['tree', 'grass', 'stone', 'rock'];

/** How a prop bends in the wind (the engine picks the shader path from it). */
export type PropWind = 'none' | 'grass' | 'tree';

/** How a placed prop collides: none, a trunk to push out of, or a sphere. */
export type PropCollisionKind = 'none' | 'trunk' | 'sphere';

/** Collision written in the baked header. Sizes are in prop units (1 = the instance's width). */
export interface PropCollision {
  kind: PropCollisionKind;
  /** Radius of the trunk or sphere, in prop units. */
  radius: number;
  /** Instances narrower than this (metres) do not collide. */
  minSize: number;
}

/** The size of one prop, in prop units: the engine reads it, never computes it. */
export interface PropFootprint {
  /** Height of the tallest variant. */
  height: number;
  /** Radius on the ground of the widest variant. */
  radius: number;
  /** Trunk radius (trees), 0 otherwise. */
  trunk: number;
  /** How far below the ground it is planted, so it never floats on a slope. */
  sink: number;
}

/** Where the albedo texture comes from. */
export type PropMaterialSource = { source: 'generated' } | { source: 'png'; asset: string };

/** The rock generator's recipe (stones and rocks). */
export interface RockRecipe {
  /** Icosphere subdivisions of the finest level of detail: 1 to 3. */
  detail: number;
  /** Big lumps, 0 to 0.5. */
  lumps: number;
  /** Small chips, 0 to 0.3. */
  chips: number;
  /** Bottom cut flat: 0 cuts half off, 1 none. */
  flatBottom: number;
  /** Hard edges (rough rock) or smooth (river stones). */
  faceted: boolean;
  /** Height over width: 1 is as tall as wide. */
  squash: number;
  /** Length over width, 1 to 2.5: long rocks lie along slopes as outcrops. */
  stretch: number;
  /** Main colour of the generated texture, "#rrggbb". */
  color: string;
  /** Colour of the cracks and grain. */
  darkColor: string;
  /** Moss on top, 0 to 1. */
  moss: number;
  /** Moss colour. */
  mossColor: string;
}

/** The grass generator's recipe: one tuft of blades. */
export interface GrassRecipe {
  /** How many blades. */
  blades: number;
  /** Pieces a blade is made of, 2 to 6 (at the finest level of detail). */
  segments: number;
  /** How far from the middle the blades stand, 0 to 1. */
  spread: number;
  /** How far the tips bend out, 0 to 1.5. */
  lean: number;
  /** How far the tips droop back down, 0 to 1. */
  droop: number;
  /** A blade's width at its foot, in tuft heights. */
  bladeWidth: number;
  /** How much shorter some blades are, 0 to 1. */
  heightVariation: number;
  /** The tuft's width over its height. */
  width: number;
  /** Blade colour, "#rrggbb". */
  color: string;
  /** How much darker the foot is, 0 to 1. */
  tipShade: number;
  /** The colour the tips turn towards, and how much. */
  tipColor: string;
  tipAmount: number;
}

/** The model generator's recipe: model files of the project, one per variant. */
export interface ModelRecipe {
  /** "asset://<id>" of FBX or COLLADA files. */
  models: string[];
  /** Triangles each level of detail keeps from the one before, 0.1 to 0.8. */
  reduction: number;
  /** Thin surfaces (leaves, cards) seen from both sides. */
  doubleSided: boolean;
}

/** The recipe of each generator, by generator id. */
export interface GeneratorRecipes {
  rock: RockRecipe;
  grass: GrassRecipe;
  model: ModelRecipe;
}

export type GeneratorId = keyof GeneratorRecipes;

/** Levels of detail: how many, and from which distance (metres) each one is used. */
export interface PropLod {
  levels: number;
  /** Start distance of levels 1… (level 0 starts at 0). */
  distances: number[];
}

/** The data of a .prop document. */
export interface PropDocument<G extends GeneratorId = GeneratorId> {
  category: PropCategory;
  generator: G;
  recipe: GeneratorRecipes[G];
  seed: number;
  /** How many shapes the bake makes from the recipe, each its own seed. */
  variants: number;
  material: { albedo: PropMaterialSource };
  collision: { kind: PropCollisionKind; minSize: number };
  lod: PropLod;
  shadows: boolean;
}

export const DEFAULT_ROCK_RECIPE: RockRecipe = {
  detail: 2,
  lumps: 0.28,
  chips: 0.1,
  flatBottom: 0.45,
  faceted: false,
  squash: 0.7,
  stretch: 1,
  color: '#8a847a',
  darkColor: '#4a453f',
  moss: 0,
  mossColor: '#5b6b34',
};

/** The engine's Meadow grass kind. */
export const DEFAULT_GRASS_RECIPE: GrassRecipe = {
  blades: 5,
  segments: 3,
  spread: 0.7,
  lean: 0.7,
  droop: 0,
  bladeWidth: 0.14,
  heightVariation: 0.35,
  width: 0.67,
  color: '#5c8f33',
  tipShade: 0.55,
  tipColor: '#bfd966',
  tipAmount: 0.15,
};

export const DEFAULT_MODEL_RECIPE: ModelRecipe = {
  models: [],
  reduction: 0.4,
  doubleSided: false,
};

/**
 * The generator a category uses by default.
 * @param category The category.
 */
export function defaultGenerator(category: PropCategory): GeneratorId {
  return category === 'grass' ? 'grass' : category === 'tree' ? 'model' : 'rock';
}

/**
 * A generator's default recipe for a category.
 * @param generator The generator.
 * @param category The category.
 */
export function defaultRecipe(generator: GeneratorId, category: PropCategory): GeneratorRecipes[GeneratorId] {
  const big = category === 'rock';
  if (generator === 'grass') return { ...DEFAULT_GRASS_RECIPE };
  if (generator === 'model') return { ...DEFAULT_MODEL_RECIPE, models: [], doubleSided: category === 'tree' || category === 'grass' };
  return { ...DEFAULT_ROCK_RECIPE, faceted: big, moss: big ? 0.25 : 0, stretch: big ? 1.5 : 1 };
}

/**
 * A new prop of a category, with its generator's defaults.
 * @param category The category.
 * @returns The document data.
 */
export function newProp(category: PropCategory): PropDocument {
  const big = category === 'rock';
  const grass = category === 'grass';
  const generator = defaultGenerator(category);
  return {
    category,
    generator,
    recipe: defaultRecipe(generator, category),
    seed: 1,
    variants: grass ? 4 : category === 'tree' ? 1 : 3,
    material: { albedo: { source: 'generated' } },
    collision: { kind: category === 'stone' ? 'sphere' : category === 'tree' ? 'trunk' : 'none', minSize: category === 'stone' ? 0.6 : 0 },
    lod: { levels: 2, distances: [big ? 60 : grass ? 15 : category === 'tree' ? 80 : 25] },
    shadows: !grass,
  };
}

/** The wind of a category. */
export function windOf(category: PropCategory): PropWind {
  return category === 'grass' ? 'grass' : category === 'tree' ? 'tree' : 'none';
}
