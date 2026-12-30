import { PROP_METRES } from 'omega-game-engine';
import { MAX_LEVELS, MAX_VARIANTS } from './bake/prop-bake';
import { PropGenerators } from './generators/prop-generators';
import {
  DEFAULT_BRANCH,
  DEFAULT_GRASS_RECIPE,
  GRASS_HEADS,
  DEFAULT_FOLIAGE,
  DEFAULT_LEAVES,
  DEFAULT_MODEL_RECIPE,
  BARK_KINDS,
  DEFAULT_TREE_RECIPE,
  FREE_CROWN,
  TREE_CROWN_SHAPES,
  TREE_LEAF_SHAPES,
  TreeCrown,
  DEFAULT_TRUNK,
  GeneratorId,
  GeneratorRecipes,
  GrassRecipe,
  ModelRecipe,
  PROP_CATEGORIES,
  PropCategory,
  PartTextures,
  Foliage,
  LEAF_FORMS,
  LEAF_LAYOUTS,
  PropCollisionKind,
  PropDocument,
  PropMaterial,
  RockRecipe,
  STONE_KINDS,
  TEXTURE_SIZES,
  TreeCurve,
  TreeNode,
  TreeRecipe,
  WHOLE_PART,
} from './prop-types';
import { PropDefaults } from './prop-defaults';
import { EditorDocuments } from '@editor/assets/documents/editor-document';
import { AssetKinds } from '@editor/assets/explorer/asset-kinds';

const FORMAT = AssetKinds.ofType('prop').document!;
const COLLISIONS: PropCollisionKind[] = ['none', 'trunk', 'sphere', 'hull'];

type RockNumber = { [K in keyof RockRecipe]: RockRecipe[K] extends number ? K : never }[keyof RockRecipe];

/** Reads and writes .prop documents. */
export class PropDocumentFile {
  /**
   * A prop from untrusted data.
   * @param raw Parsed JSON.
   * @returns The prop, every field checked.
   */
  static from(raw: any): PropDocument {
    const category: PropCategory = PROP_CATEGORIES.includes(raw?.category) ? raw.category : 'stone';
    const d = PropDefaults.create(category);
    const levels = Math.round(PropDocumentFile.number(raw?.lod?.levels, d.lod.levels, 1, MAX_LEVELS));
    const distances = Array.isArray(raw?.lod?.distances)
      ? raw.lod.distances.slice(0, levels - 1).map((x: unknown, i: number) => PropDocumentFile.number(x, d.lod.distances[i] ?? 40, 1, 5000))
      : d.lod.distances.slice(0, levels - 1);
    // The generator must be one the category can use; otherwise the category's own.
    const generator: GeneratorId = PropGenerators.for(category).includes(raw?.generator) ? raw.generator : d.generator;
    return {
      category,
      generator,
      recipe: PropDocumentFile.recipe(generator, raw?.recipe, category),
      seed: Math.round(PropDocumentFile.number(raw?.seed, d.seed, 0, 1e9)),
      variants: Math.round(PropDocumentFile.number(raw?.variants, d.variants, 1, MAX_VARIANTS)),
      material: PropDocumentFile.material(raw?.material),
      collision: {
        kind: COLLISIONS.includes(raw?.collision?.kind) ? raw.collision.kind : d.collision.kind,
        minSize: PropDocumentFile.number(raw?.collision?.minSize, d.collision.minSize, 0, 1000),
      },
      lod: { levels, distances },
      shadows: typeof raw?.shadows === 'boolean' ? raw.shadows : d.shadows,
    };
  }

  /**
   * Reads a .prop file.
   * @param text Its text.
   * @returns The prop.
   * @throws DocumentError when it is not a prop document this editor can read.
   */
  static read(text: string): PropDocument {
    return PropDocumentFile.from(EditorDocuments.read(text, FORMAT).data);
  }

  /**
   * The text of a .prop file.
   * @param prop The prop.
   * @returns JSON.
   */
  static write(prop: PropDocument): string {
    return EditorDocuments.write(FORMAT, prop);
  }

  /**
   * The baked file's name beside a prop: "Boulder.prop" → "Boulder.prop.bin".
   * @param propFile The .prop file name.
   */
  static bakedName(propFile: string): string {
    return `${propFile}.bin`;
  }

  private static number(v: unknown, fallback: number, min = -Infinity, max = Infinity): number {
    return typeof v === 'number' && Number.isFinite(v) ? Math.min(Math.max(v, min), max) : fallback;
  }

  private static color(v: unknown, fallback: string): string {
    return (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback);
  }

  private static rock(raw: any, category: PropCategory): RockRecipe {
    const { number, color } = PropDocumentFile, d = PropDefaults.recipe('rock', category) as RockRecipe, from = typeof raw?.squash === 'number' ? PropDocumentFile.rockInMetres(raw, category) : raw;
    const read = (key: RockNumber, min: number, max: number) => number(from?.[key], d[key], min, max);
    return {
      width: read('width', 0.02, 40), height: read('height', 0.02, 40), depth: read('depth', 0.02, 40),
      count: Math.round(read('count', 1, 24)), spread: read('spread', 0.05, 4), detail: Math.round(read('detail', 1, 4)),
      roundness: read('roundness', 0, 1), taper: read('taper', 0, 0.9), lumps: read('lumps', 0, 1), cuts: Math.round(read('cuts', 0, 24)), cutDepth: read('cutDepth', 0, 0.6),
      layers: read('layers', 0, 1), layerSize: read('layerSize', 0.01, 5), cracks: read('cracks', 0, 1), blocks: read('blocks', 0.15, 1.5), upright: read('upright', 0.2, 2),
      roughness: read('roughness', 0, 1), stone: oneOf(from?.stone, STONE_KINDS, d.stone), color: color(from?.color, d.color), darkColor: color(from?.darkColor, d.darkColor),
      lichen: read('lichen', 0, 1), moss: read('moss', 0, 1), mossColor: color(from?.mossColor, d.mossColor), earth: read('earth', 0, 1), earthColor: color(from?.earthColor, d.earthColor),
    };
  }

  /** Rocks from before they had their size in metres: about 1 across, as big as a terrain made them. */
  private static rockInMetres(raw: any, category: PropCategory): any {
    const across = category === 'rock' ? 6 : PROP_METRES.stone;
    return {
      ...raw, width: across * (raw.stretch ?? 1), height: across * raw.squash, depth: across, detail: Math.min((raw.detail ?? 2) + 1, 3), roundness: raw.faceted ? 0.3 : 0.85,
      lumps: (raw.lumps ?? 0.28) * 2, cuts: raw.faceted ? 12 : 2, cutDepth: 0.3, roughness: 0.2 + (raw.chips ?? 0.1) * 2,
    };
  }

  private static grass(raw: any): GrassRecipe {
    const d = DEFAULT_GRASS_RECIPE, { number, color } = PropDocumentFile, from = typeof raw?.height === 'number' ? raw : PropDocumentFile.grassInMetres(raw);
    return {
      height: number(from?.height, d.height, 0.02, 2.5),
      width: number(from?.width, d.width, 0.05, 2),
      blade: number(from?.blade, d.blade, 0.002, 0.1),
      blades: Math.round(number(from?.blades, d.blades, 0, 40)),
      segments: Math.round(number(from?.segments, d.segments, 1, 6)),
      spread: number(from?.spread, d.spread, 0, 1),
      lean: number(from?.lean, d.lean, 0, 1.5),
      droop: number(from?.droop, d.droop, 0, 1),
      heightVariation: number(from?.heightVariation, d.heightVariation, 0, 1),
      color: color(from?.color, d.color),
      tipShade: number(from?.tipShade, d.tipShade, 0, 1),
      tipColor: color(from?.tipColor, d.tipColor),
      tipAmount: number(from?.tipAmount, d.tipAmount, 0, 1),
      dry: number(from?.dry, d.dry, 0, 1),
      heads: {
        kind: GRASS_HEADS.includes(from?.heads?.kind) ? from.heads.kind : d.heads.kind,
        count: Math.round(number(from?.heads?.count, d.heads.count, 0, 30)),
        size: number(from?.heads?.size, d.heads.size, 0.005, 0.5),
        color: color(from?.heads?.color, d.heads.color),
      },
    };
  }

  /** Grass from before it had its size in metres: its widths were shares of its height, and terrains made it 45 cm tall. */
  private static grassInMetres(raw: any): any {
    if (!raw || (typeof raw.width !== 'number' && typeof raw.bladeWidth !== 'number')) return raw;
    const height = 0.45, width = (raw.width ?? 0.67) * height;
    return { ...raw, height, width, blade: (raw.bladeWidth ?? 0.14) * width, dry: 0 };
  }

  private static model(raw: any): ModelRecipe {
    const d = DEFAULT_MODEL_RECIPE;
    const models = Array.isArray(raw?.models)
      ? raw.models.filter((m: unknown): m is string => typeof m === 'string' && !!m).slice(0, MAX_VARIANTS)
      : [];
    return {
      models,
      reduction: PropDocumentFile.number(raw?.reduction, d.reduction, 0.1, 0.8),
      doubleSided: typeof raw?.doubleSided === 'boolean' ? raw.doubleSided : d.doubleSided,
    };
  }

  private static curve(raw: unknown, fallback: TreeCurve): TreeCurve {
    if (!Array.isArray(raw)) return fallback.map((p) => [...p] as [number, number]);
    const points = raw
      .filter((p): p is [number, number] => Array.isArray(p) && typeof p[0] === 'number' && typeof p[1] === 'number')
      .map(([x, y]) => [PropDocumentFile.number(x, 0, 0, 1), PropDocumentFile.number(y, 0, 0, 1)] as [number, number])
      .sort((a, b) => a[0] - b[0])
      .slice(0, 16);
    return points.length >= 2 ? points : fallback.map((p) => [...p] as [number, number]);
  }

  private static node(raw: any): TreeNode | null {
    if (raw?.kind === 'trunk') {
      const d = DEFAULT_TRUNK;
      return {
        kind: 'trunk',
        radius: PropDocumentFile.number(raw.radius, d.radius, 0.005, 0.15),
        radiusCurve: PropDocumentFile.curve(raw.radiusCurve, d.radiusCurve),
        randomness: PropDocumentFile.number(raw.randomness, d.randomness, 0, 1),
        upAttraction: PropDocumentFile.number(raw.upAttraction, d.upAttraction, 0, 1),
        flare: PropDocumentFile.number(raw.flare, d.flare, 0, 2),
        rootHeight: PropDocumentFile.number(raw.rootHeight, d.rootHeight, 0, 0.4),
        flareCount: Math.round(PropDocumentFile.number(raw.flareCount, d.flareCount, 0, 12)),
        fork: Math.round(PropDocumentFile.number(raw.fork, 0, 0, 5)),
        forkHeight: PropDocumentFile.number(raw.forkHeight, d.forkHeight, 0.05, 0.9),
        forkSpread: PropDocumentFile.number(raw.forkSpread, d.forkSpread, 0, 80),
      };
    }
    if (raw?.kind === 'branch') {
      const d = DEFAULT_BRANCH;
      return {
        kind: 'branch',
        count: Math.round(PropDocumentFile.number(raw.count, d.count, 0, 120)),
        start: PropDocumentFile.number(raw.start, d.start, 0, 1),
        end: PropDocumentFile.number(raw.end, d.end, 0, 1),
        length: PropDocumentFile.number(raw.length, d.length, 0.02, 1.5),
        lengthCurve: PropDocumentFile.curve(raw.lengthCurve, d.lengthCurve),
        angle: PropDocumentFile.number(raw.angle, d.angle, 0, 150),
        radius: PropDocumentFile.number(raw.radius, d.radius, 0.05, 1),
        randomness: PropDocumentFile.number(raw.randomness, d.randomness, 0, 1),
        gravity: PropDocumentFile.number(raw.gravity, d.gravity, -1, 2),
        spin: PropDocumentFile.number(raw.spin, d.spin, 0, 360),
        flatness: PropDocumentFile.number(raw.flatness, 0, 0, 1),
      };
    }
    if (raw?.kind === 'leaf') {
      const d = DEFAULT_LEAVES;
      return {
        kind: 'leaf',
        count: Math.round(PropDocumentFile.number(raw.count, d.count, 0, 60)),
        start: PropDocumentFile.number(raw.start, d.start, 0, 1),
        size: PropDocumentFile.number(raw.size, d.size, 0.005, 0.5),
      };
    }
    return null;
  }

  private static foliage(raw: any): Foliage {
    const d = DEFAULT_FOLIAGE;
    return {
      onClumps: raw?.onClumps === true,
      form: oneOf(raw?.form, LEAF_FORMS, d.form),
      layout: oneOf(raw?.layout, LEAF_LAYOUTS, d.layout),
      count: Math.round(PropDocumentFile.number(raw?.count, d.count, 1, 160)),
      length: PropDocumentFile.number(raw?.length, d.length, 0.04, 0.9),
      width: PropDocumentFile.number(raw?.width, d.width, 0.3, 2.5),
      spread: PropDocumentFile.number(raw?.spread, d.spread, 0, 1),
      lift: PropDocumentFile.number(raw?.lift, d.lift, -90, 90),
      teeth: PropDocumentFile.number(raw?.teeth, d.teeth, 0, 1),
      veins: PropDocumentFile.number(raw?.veins, d.veins, 0, 1),
      variation: PropDocumentFile.number(raw?.variation, d.variation, 0, 1),
      twig: PropDocumentFile.number(raw?.twig, d.twig, 0, 1),
    };
  }

  /** Trees saved before crowns had shapes keep the one their branches make. */
  private static crown(raw: any): TreeCrown {
    const d = FREE_CROWN;
    return {
      shape: oneOf(raw?.shape, TREE_CROWN_SHAPES, d.shape),
      base: PropDocumentFile.number(raw?.base, d.base, 0, 0.9),
      width: PropDocumentFile.number(raw?.width, d.width, 0.05, 1),
      unevenness: PropDocumentFile.number(raw?.unevenness, d.unevenness, 0, 1),
    };
  }

  private static tree(raw: any): TreeRecipe {
    const d = DEFAULT_TREE_RECIPE;
    const read = Array.isArray(raw?.nodes) ? raw.nodes.map(PropDocumentFile.node).filter((n: TreeNode | null): n is TreeNode => !!n) : [];
    // One trunk, first; the rest after it.
    const rest = read.filter((n: TreeNode) => n.kind !== 'trunk').slice(0, MAX_TREE_NODES - 1);
    const trunk = read.find((n: TreeNode) => n.kind === 'trunk') ?? PropDocumentFile.node(DEFAULT_TRUNK)!;
    const nodes = read.length ? [trunk, ...rest] : structuredClone(d.nodes);
    return {
      height: PropDocumentFile.number(raw?.height, d.height, 0.3, 60),
      nodes,
      crown: read.length ? PropDocumentFile.crown(raw?.crown) : { ...d.crown },
      leafShape: oneOf(raw?.leafShape, TREE_LEAF_SHAPES, 'clumps'),
      foliage: PropDocumentFile.foliage(raw?.foliage),
      barkKind: oneOf(raw?.barkKind, BARK_KINDS, d.barkKind),
      barkRepeat: Math.round(PropDocumentFile.number(raw?.barkRepeat, d.barkRepeat, 1, 6)),
      barkStretch: PropDocumentFile.number(raw?.barkStretch, d.barkStretch, 0.25, 4),
      barkColor: PropDocumentFile.color(raw?.barkColor, d.barkColor),
      barkDark: PropDocumentFile.color(raw?.barkDark, d.barkDark),
      leafColor: PropDocumentFile.color(raw?.leafColor, d.leafColor),
      leafColor2: PropDocumentFile.color(raw?.leafColor2, d.leafColor2),
    };
  }

  private static recipe(generator: GeneratorId, raw: any, category: PropCategory): GeneratorRecipes[GeneratorId] {
    if (generator === 'grass') return PropDocumentFile.grass(raw);
    if (generator === 'model') return PropDocumentFile.model(raw);
    if (generator === 'tree') return PropDocumentFile.tree(raw);
    return PropDocumentFile.rock(raw, category);
  }

  private static part(raw: any): PartTextures | null {
    const ref = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined);
    const albedo = ref(raw?.albedo), normal = ref(raw?.normal);
    if (!albedo && !normal) return null;
    return {
      ...(albedo && { albedo }),
      ...(normal && { normal }),
      strength: PropDocumentFile.number(raw.strength, 1, 0, 2),
      flipGreen: raw.flipGreen === true,
      ...(typeof raw.repeat === 'number' && { repeat: Math.round(PropDocumentFile.number(raw.repeat, 1, 1, 8)) }),
    };
  }

  private static material(raw: any): PropMaterial {
    const given = raw?.parts && typeof raw.parts === 'object' && !Array.isArray(raw.parts) ? Object.entries(raw.parts).slice(0, MAX_PARTS) : [];
    const parts = Object.fromEntries(given.map(([id, p]) => [id, PropDocumentFile.part(p)]).filter((e): e is [string, PartTextures] => !!e[1]));
    // Before parts had textures, one image could cover the whole prop.
    const old = raw?.albedo;
    if (old?.source === 'png' && typeof old.asset === 'string' && old.asset && !parts[WHOLE_PART]) {
      parts[WHOLE_PART] = { albedo: old.asset, strength: 1, flipGreen: false };
    }
    return { parts, size: TEXTURE_SIZES.includes(raw?.size) ? raw.size : 512 };
  }
}

/** The most functions a tree stack may have. */
export const MAX_TREE_NODES = 8;

const oneOf = <T extends string>(v: unknown, list: readonly T[], otherwise: T): T => (list.includes(v as T) ? (v as T) : otherwise);

/** The most parts a document may give images to (a model has one per material). */
const MAX_PARTS = 64;

