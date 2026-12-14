/**
 * Relief recipes: a stack of reliefs, each with the shapes that say where it
 * acts. Applying a recipe builds the ground from flat, layer by layer.
 *
 * Positions and lengths are relative to the terrain, so a recipe fits a
 * terrain of any size: x and z go from 0 to 1 across the terrain's area
 * (x = 0 west edge, z = 0 near edge at the area's lowest z), and lengths
 * (radius, edge, width…) are fractions of the area's larger side.
 */
import { ReliefSettings } from '../terrain-generator';

/** How a layer meets the ground the layers below made. */
export type LayerBlend =
  /** Takes the layer's height (ground + weight × (layer − ground)). */
  | 'replace'
  /** Adds the layer's height. */
  | 'add'
  /** Only raises: max(ground, layer). Flat-topped mesas. */
  | 'raise'
  /** Only lowers: min(ground, layer). Rivers and lakes. */
  | 'carve';

/** An edge of the terrain, for bands. */
export type TerrainEdge = 'near' | 'far' | 'left' | 'right';

/** Everywhere. */
export interface WholeShape {
  kind: 'whole';
}

/** A strip along an edge: full up to `full` from the edge, fading out by `reach`. */
export interface BandShape {
  kind: 'band';
  edge: TerrainEdge;
  /** Distance from the edge where the band is still full. */
  full: number;
  /** Distance from the edge where it is gone. */
  reach: number;
  /** The part of the edge it covers (0–1 along it), fading over `fade`. */
  from: number;
  to: number;
  fade: number;
  /** Wobble of the inner border, and the size of its waves. */
  wobble: number;
  wobbleScale: number;
  seed: number;
}

/** A patch with a wobbly outline. */
export interface BlobShape {
  kind: 'blob';
  x: number;
  z: number;
  radius: number;
  /** Width of the soft border, inside the radius. */
  edge: number;
  /** Depth over width (1 round, 0.5 twice as wide as deep). */
  aspect: number;
  /** Turn of the long axis, in degrees. */
  rotation: number;
  /** How far the outline wanders, as a fraction of the radius. */
  roughness: number;
  seed: number;
}

/** A course through points: rivers, roads, ridges. */
export interface PathShape {
  kind: 'path';
  points: [number, number][];
  /** Half width where it is full. */
  width: number;
  /** Width of the soft border outside it. */
  edge: number;
  wobble: number;
  seed: number;
}

/** A painted weight map over the whole terrain (kept in the recipe's binary). */
export interface PaintedShape {
  kind: 'painted';
  /** Side of the square map, in samples. */
  size: number;
  /** Name of its array in the recipe's binary. */
  blob: string;
}

export type LayerShape = WholeShape | BandShape | BlobShape | PathShape | PaintedShape;
export type ShapeKind = LayerShape['kind'];

/** One relief of the stack. */
export interface ReliefLayer {
  id: string;
  name: string;
  visible: boolean;
  relief: ReliefSettings;
  blend: LayerBlend;
  /** 0–1: how much of the layer is let through. */
  strength: number;
  /** Where it acts: the strongest shape at each point. */
  shapes: LayerShape[];
}

/** The data of a .relief document. */
export interface ReliefRecipe {
  layers: ReliefLayer[];
}

/** The format of .relief documents (the version is the kind's, in asset-kinds.ts). */
export const RELIEF_FORMAT_ID = 'omega.relief';

/**
 * A new id for a layer.
 * @returns A short random id.
 */
export function layerId(): string {
  return Math.random().toString(36).slice(2, 10);
}

/**
 * A shape of a kind with starting values, centred on the terrain.
 * @param kind The kind of shape.
 * @param seed Seed for its noise.
 * @param paintedBlob Name of the binary array, for painted shapes.
 * @returns The shape.
 */
export function newShape(kind: ShapeKind, seed = 1, paintedBlob = 'painted'): LayerShape {
  switch (kind) {
    case 'whole': return { kind };
    case 'band': return { kind, edge: 'far', full: 0.15, reach: 0.4, from: 0, to: 1, fade: 0, wobble: 0.08, wobbleScale: 0.18, seed };
    case 'blob': return { kind, x: 0.5, z: 0.5, radius: 0.12, edge: 0.05, aspect: 1, rotation: 0, roughness: 0.25, seed };
    case 'path': return { kind, points: [[0.2, 0.2], [0.5, 0.5], [0.8, 0.8]], width: 0.012, edge: 0.03, wobble: 0.004, seed };
    case 'painted': return { kind, size: 256, blob: paintedBlob };
  }
}
