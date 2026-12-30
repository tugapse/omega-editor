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

/** How a placed prop collides: none, a trunk to push out of, a sphere, or the convex hull of its simplest mesh. */
export type PropCollisionKind = 'none' | 'trunk' | 'sphere' | 'hull';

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

/** What a rock is made of: its pattern and tones. */
export const STONE_KINDS = ['granite', 'limestone', 'sandstone', 'slate', 'basalt'] as const;
export type StoneKind = (typeof STONE_KINDS)[number];

/** The rock generator's recipe (stones and rocks). Lengths in metres. */
export interface RockRecipe {
  /** One rock's size. */
  width: number;
  height: number;
  depth: number;
  /** Stones in one prop, and how wide they lie. */
  count: number;
  spread: number;
  /** How fine the mesh is, 1 to 4: what is smaller is in the normal map. */
  detail: number;
  /** From a block (0) to a ball (1). */
  roundness: number;
  /** How much narrower the top is, 0 to 0.9. */
  taper: number;
  /** Big lumps, 0 to 1. */
  lumps: number;
  /** Flat faces where pieces broke off, and how deep. */
  cuts: number;
  cutDepth: number;
  /** Layers lying on each other: how much they stand out (0 to 1), and how thick they are. */
  layers: number;
  layerSize: number;
  /** Cracks: how deep (0 to 1), how big the blocks between them are (a share of the rock), and how much taller than wide (below 1). */
  cracks: number;
  blocks: number;
  upright: number;
  /** Small relief, 0 to 1. */
  roughness: number;
  stone: StoneKind;
  /** Colours are "#rrggbb"; the dark one is that of hollows and grain. */
  color: string;
  darkColor: string;
  /** Lichen, moss on what faces the sky, and earth at the foot: 0 to 1. */
  lichen: number;
  moss: number;
  mossColor: string;
  earth: number;
  earthColor: string;
}

/** What grows on the stems of a grass. */
export const GRASS_HEADS = ['none', 'ears', 'flowers', 'clover'] as const;
export type GrassHeadKind = (typeof GRASS_HEADS)[number];

/** Stems among the blades, with something on them. */
export interface GrassHeads {
  kind: GrassHeadKind;
  /** Stems in a tuft. */
  count: number;
  /** An ear's length, or how wide a flower or a clover is (m). */
  size: number;
  /** "#rrggbb". */
  color: string;
}

/** The grass generator's recipe: one tuft of blades. */
export interface GrassRecipe {
  /** The tallest blades, and how wide the tuft is (m). */
  height: number;
  width: number;
  /** How many blades, and how wide each one is (m). */
  blades: number;
  blade: number;
  /** Pieces a blade is made of, 1 to 6 (at the finest level of detail). */
  segments: number;
  /** How far from the middle the blades stand, 0 to 1. */
  spread: number;
  /** How far the tips bend out, 0 to 1.5. */
  lean: number;
  /** How far the tips droop back down, 0 to 1. */
  droop: number;
  /** How much shorter some blades are, 0 to 1. */
  heightVariation: number;
  /** Blade colour, "#rrggbb". */
  color: string;
  /** How much darker the foot is, 0 to 1. */
  tipShade: number;
  /** The colour the tips turn towards, and how much. */
  tipColor: string;
  tipAmount: number;
  /** How many of the blades are dry, 0 to 1. */
  dry: number;
  heads: GrassHeads;
}

/** The model generator's recipe: model files of the project, one per variant. */
export interface ModelRecipe {
  /** "asset://<id>" of FBX, GLB or COLLADA files. */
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
  /** With a crown shape: how many leaders the trunk parts into (0 or 1: it goes on to the top). */
  fork: number;
  /** Height where it parts, in tree heights. */
  forkHeight: number;
  /** How far the leaders lean apart, in degrees. */
  forkSpread: number;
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
  /** Pull down (positive) or up (negative), -1 to 2; from about 1.5 branches hang, as a willow's. */
  gravity: number;
  /** Turn from one branch to the next around the parent, in degrees (137.5: the golden angle). */
  spin: number;
  /** With a crown shape: branches of branches to the left and right, level with the ground, as a fir's (1), or all round (0). */
  flatness: number;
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

/** How leaves are drawn: opaque clumps, pairs of crossed cards with cut-out leaves, sprays of bent ones, or a palm's long fronds (both sides). */
export const TREE_LEAF_SHAPES = ['clumps', 'cards', 'sprays', 'fronds'] as const;
export type TreeLeafShape = (typeof TREE_LEAF_SHAPES)[number];

/** The generated bark: in plates, an oak's ridges, a pine's scales, smooth, a birch's paper, a palm's rings, or bare dead wood. */
export const BARK_KINDS = ['plates', 'ridges', 'scales', 'smooth', 'paper', 'rings', 'bare'] as const;
export type BarkKind = (typeof BARK_KINDS)[number];

/** The space the crown fills; "free": whatever the branch functions make. */
export const TREE_CROWN_SHAPES = ['round', 'oval', 'dome', 'cone', 'column', 'umbrella', 'free'] as const;
export type TreeCrownShape = (typeof TREE_CROWN_SHAPES)[number];

/** A tree's crown. */
export interface TreeCrown {
  shape: TreeCrownShape;
  /** Height of its bottom, in tree heights. */
  base: number;
  /** Its radius where it is widest, in tree heights. */
  width: number;
  /** How uneven its outline is, 0 to 1. */
  unevenness: number;
}

/** The outline of a drawn leaf. */
export const LEAF_FORMS = ['oval', 'pointed', 'heart', 'lobed', 'maple', 'needle'] as const;
export type LeafForm = (typeof LEAF_FORMS)[number];

/** How leaves sit in the texture: on a sprig with twigs of its own, round a twig, in pairs along it, or spread from one point. */
export const LEAF_LAYOUTS = ['sprig', 'scattered', 'pairs', 'fan'] as const;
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
  /** How tall it is at size 1, in metres. */
  height: number;
  nodes: TreeNode[];
  crown: TreeCrown;
  leafShape: TreeLeafShape;
  foliage: Foliage;
  barkKind: BarkKind;
  /** Times the bark's texture goes round the foot of the trunk; thinner branches take fewer. */
  barkRepeat: number;
  /** Height of the bark's texture over its width, on the tree. */
  barkStretch: number;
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

/** A boulder about as tall as a person. */
export const DEFAULT_ROCK_RECIPE: RockRecipe = {
  width: 2.3, height: 1.7, depth: 1.9, count: 1, spread: 0.5, detail: 3,
  roundness: 0.62, taper: 0.12, lumps: 0.55, cuts: 11, cutDepth: 0.3, layers: 0, layerSize: 0.35, cracks: 0.22, blocks: 0.6, upright: 0.8, roughness: 0.5,
  stone: 'granite', color: '#a39d92', darkColor: '#3d3a36', lichen: 0.35, moss: 0, mossColor: '#56662f', earth: 0.35, earthColor: '#5d4c38',
};

export const NO_HEADS: GrassHeads = { kind: 'none', count: 4, size: 0.05, color: '#f4f1e6' };

/** The engine's Meadow grass kind. */
export const DEFAULT_GRASS_RECIPE: GrassRecipe = {
  height: 0.42,
  width: 0.68,
  blade: 0.02,
  blades: 11,
  segments: 4,
  spread: 0.85,
  lean: 0.75,
  droop: 0.35,
  heightVariation: 0.55,
  color: '#4d7524',
  tipShade: 0.35,
  tipColor: '#85a342',
  tipAmount: 0.5,
  dry: 0.07,
  heads: NO_HEADS,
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
  fork: 0,
  forkHeight: 0.4,
  forkSpread: 30,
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
  flatness: 0,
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

/** The crown of trees saved before crowns had shapes: the one their branches make. */
export const FREE_CROWN: TreeCrown = { shape: 'free', base: 0.3, width: 0.4, unevenness: 0.5 };

/** A broadleaf: a trunk that parts, branches, twigs, sprays of leaves. */
export const DEFAULT_TREE_RECIPE: TreeRecipe = {
  height: 9,
  nodes: [
    { ...DEFAULT_TRUNK, radius: 0.032, radiusCurve: [[0, 1], [0.4, 0.78], [1, 0.15]], randomness: 0.3, upAttraction: 0.4, flare: 0.7, rootHeight: 0.07, fork: 3, forkHeight: 0.36, forkSpread: 34 },
    { ...DEFAULT_BRANCH, count: 11, start: 0.12, end: 0.97, length: 1, lengthCurve: [[0, 1], [1, 0.8]], angle: 52, radius: 0.62, randomness: 0.45, gravity: -0.1 },
    { ...DEFAULT_TWIGS, count: 8, start: 0.25, end: 0.98, length: 0.5, angle: 48, radius: 0.55, randomness: 0.5, gravity: 0.05 },
    { ...DEFAULT_LEAVES, count: 9, start: 0.15, size: 0.07 },
  ],
  crown: { shape: 'round', base: 0.26, width: 0.42, unevenness: 0.6 },
  leafShape: 'sprays',
  foliage: { ...DEFAULT_FOLIAGE, layout: 'sprig', form: 'lobed', count: 75, length: 0.17, width: 1.15, spread: 0.8, veins: 0.6, twig: 0.4 },
  barkKind: 'plates',
  barkRepeat: 2,
  barkStretch: 1.6,
  barkColor: '#75655a',
  barkDark: '#2f2620',
  leafColor: '#3f5f26',
  leafColor2: '#6b8a3a',
};

export const DEFAULT_MODEL_RECIPE: ModelRecipe = {
  models: [],
  reduction: 0.4,
  doubleSided: false,
};

