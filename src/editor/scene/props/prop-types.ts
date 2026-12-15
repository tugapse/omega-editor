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

/** Project images given to one part of a prop (its bark, its leaves…), in place of the generated texture. */
export interface PartTextures {
  /** "asset://<id>" of the colour image; absent: generated. */
  albedo?: string;
  /** "asset://<id>" of the normal map; absent: flat. */
  normal?: string;
  /** How strong the normal map is, 0 to 2. */
  strength: number;
  /** The normal map has its green pointing down (DirectX). */
  flipGreen: boolean;
  /** How many times the images repeat; absent: the part's own default. */
  repeat?: number;
}

/** The part that stands for the whole prop: one image over everything, with the shape's own uvs. */
export const WHOLE_PART = 'all';

/** Sides a part's images may take in the baked texture, in pixels. */
export const TEXTURE_SIZES = [256, 512, 1024] as const;

/** A prop's textures: the images given by part id (parts without one stay generated). */
export interface PropMaterial {
  parts: Record<string, PartTextures>;
  /** Largest side of a part with images in the baked texture, in pixels. */
  size: number;
}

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

/** A curve over 0…1: points (x, y), x rising, y 0 to 1; straight lines between them. */
export type TreeCurve = [number, number][];

/** The trunk: the first function of a tree. Lengths are in tree heights, radii too. */
export interface TreeTrunkNode {
  kind: 'trunk';
  /** Radius at the foot. */
  radius: number;
  /** Radius along the trunk, foot to top. */
  radiusCurve: TreeCurve;
  /** How much it wanders, 0 to 1. */
  randomness: number;
  /** How strongly it keeps growing up, 0 to 1. */
  upAttraction: number;
  /** Roots: how much wider the foot gets, 0 to 2, over how much of the height, and in how many lobes. */
  flare: number;
  rootHeight: number;
  flareCount: number;
}

/** Branches grown on every branch the function before made (the trunk, for the first). */
export interface TreeBranchNode {
  kind: 'branch';
  /** Branches on each parent (on the longest one; shorter parents get fewer). */
  count: number;
  /** Part of the parent they grow on, 0 (foot) to 1 (tip). */
  start: number;
  end: number;
  /** Length over the parent's length. */
  length: number;
  /** Length by where they start along that part: the crown's silhouette. */
  lengthCurve: TreeCurve;
  /** Angle from the parent, in degrees. */
  angle: number;
  /** Radius at the foot over the parent's radius there. */
  radius: number;
  randomness: number;
  /** Pull down (positive) or up (negative), -1 to 1. */
  gravity: number;
  /** Turn from one branch to the next around the parent, in degrees (137.5: the golden angle). */
  spin: number;
}

/** Leaves on every branch the function before made. */
export interface TreeLeafNode {
  kind: 'leaf';
  /** Leaves on each branch. */
  count: number;
  /** Part of the branch they grow on, from here to the tip. */
  start: number;
  /** Size in tree heights. */
  size: number;
}

export type TreeNode = TreeTrunkNode | TreeBranchNode | TreeLeafNode;

/** How leaves are drawn: opaque clumps, or cards with cut-out leaves (both sides). */
export type TreeLeafShape = 'clumps' | 'cards';

/** The outline of a drawn leaf. */
export const LEAF_FORMS = ['oval', 'pointed', 'heart', 'lobed', 'maple', 'needle'] as const;
export type LeafForm = (typeof LEAF_FORMS)[number];

/** How leaves sit in the texture: round a twig, in pairs along it, or spread from one point. */
export const LEAF_LAYOUTS = ['scattered', 'pairs', 'fan'] as const;
export type LeafLayout = (typeof LEAF_LAYOUTS)[number];

/** The leaves drawn in a tree's generated texture. */
export interface Foliage {
  /** On clumps, draws these leaves instead of plain leafy noise (cards always have them). */
  onClumps: boolean;
  form: LeafForm;
  layout: LeafLayout;
  /** Leaves in the texture. */
  count: number;
  /** Length of a leaf, in texture widths. */
  length: number;
  /** Width against the form's natural one. */
  width: number;
  /** How far they spread from the twig, 0 to 1. */
  spread: number;
  /** Turns the leaves up (positive) or down, in degrees. */
  lift: number;
  /** Teeth along the edge, 0 to 1. */
  teeth: number;
  /** How strong the veins are, 0 to 1. */
  veins: number;
  /** How much the leaves differ in colour, 0 to 1. */
  variation: number;
  /** Thickness of the twig, 0 (none) to 1. */
  twig: number;
}

/** The tree generator's recipe: a stack of functions, trunk first. */
export interface TreeRecipe {
  nodes: TreeNode[];
  leafShape: TreeLeafShape;
  foliage: Foliage;
  barkColor: string;
  barkDark: string;
  leafColor: string;
  leafColor2: string;
}

/** The recipe of each generator, by generator id. */
export interface GeneratorRecipes {
  rock: RockRecipe;
  grass: GrassRecipe;
  model: ModelRecipe;
  tree: TreeRecipe;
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
  material: PropMaterial;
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

export const DEFAULT_TRUNK: TreeTrunkNode = {
  kind: 'trunk',
  radius: 0.035,
  radiusCurve: [[0, 1], [0.5, 0.6], [1, 0.12]],
  randomness: 0.25,
  upAttraction: 0.6,
  flare: 0.6,
  rootHeight: 0.08,
  flareCount: 5,
};

export const DEFAULT_BRANCH: TreeBranchNode = {
  kind: 'branch',
  count: 9,
  start: 0.35,
  end: 0.95,
  length: 0.45,
  lengthCurve: [[0, 0.7], [0.4, 1], [1, 0.35]],
  angle: 50,
  radius: 0.55,
  randomness: 0.3,
  gravity: 0.15,
  spin: 137.5,
};

export const DEFAULT_TWIGS: TreeBranchNode = {
  ...DEFAULT_BRANCH,
  count: 5,
  start: 0.25,
  end: 1,
  length: 0.4,
  lengthCurve: [[0, 1], [1, 0.4]],
  angle: 40,
  radius: 0.5,
  randomness: 0.4,
  gravity: 0.1,
};

export const DEFAULT_LEAVES: TreeLeafNode = {
  kind: 'leaf',
  count: 6,
  start: 0.3,
  size: 0.09,
};

export const DEFAULT_FOLIAGE: Foliage = {
  onClumps: false,
  form: 'oval',
  layout: 'scattered',
  count: 34,
  length: 0.29,
  width: 1,
  spread: 0.75,
  lift: 0,
  teeth: 0,
  veins: 0.5,
  variation: 1,
  twig: 0,
};

/** A broadleaf: trunk, branches, twigs, leaves. */
export const DEFAULT_TREE_RECIPE: TreeRecipe = {
  nodes: [DEFAULT_TRUNK, DEFAULT_BRANCH, DEFAULT_TWIGS, DEFAULT_LEAVES],
  leafShape: 'clumps',
  foliage: DEFAULT_FOLIAGE,
  barkColor: '#6b5442',
  barkDark: '#3a2c22',
  leafColor: '#4f7a2e',
  leafColor2: '#7fa046',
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
  return category === 'grass' ? 'grass' : category === 'tree' ? 'tree' : 'rock';
}

/**
 * A generator's default recipe for a category.
 * @param generator The generator.
 * @param category The category.
 */
export function defaultRecipe(generator: GeneratorId, category: PropCategory): GeneratorRecipes[GeneratorId] {
  const big = category === 'rock';
  if (generator === 'grass') return { ...DEFAULT_GRASS_RECIPE };
  if (generator === 'tree') return structuredClone(DEFAULT_TREE_RECIPE);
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
    variants: grass ? 4 : category === 'tree' ? 2 : 3,
    material: { parts: {}, size: 512 },
    collision: { kind: category === 'stone' ? 'sphere' : category === 'tree' ? 'trunk' : 'none', minSize: category === 'stone' ? 0.6 : 0 },
    lod: { levels: 2, distances: [big ? 60 : grass ? 15 : category === 'tree' ? 80 : 25] },
    shadows: !grass,
  };
}

/** The wind of a category. */
export function windOf(category: PropCategory): PropWind {
  return category === 'grass' ? 'grass' : category === 'tree' ? 'tree' : 'none';
}
