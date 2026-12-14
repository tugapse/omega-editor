/**
 * The height a recipe gives at a point: the layers applied from flat ground,
 * bottom first, each blended by its shapes' weight and its strength.
 */
import { heightField, ReliefArea } from 'omega-game-engine';
import { LayerBlend, ReliefRecipe } from './layer-types';
import { ShapeBlobs, shapesWeight, Weight } from './layer-shapes';

/** A layer made ready to sample: its height field and weight in world metres. */
export interface ComposedLayer {
  height: (x: number, z: number) => number;
  /** Weight at world (x, z), strength included. */
  weight: (x: number, z: number) => number;
  blend: LayerBlend;
}

/**
 * Relative coordinates of the area, and the function from world metres to them.
 * @param area The terrain's area.
 * @returns Converters both ways and the length unit (the larger side).
 */
export function areaFrame(area: ReliefArea) {
  const w = Math.max(area.x1 - area.x0, 1e-6), d = Math.max(area.z1 - area.z0, 1e-6);
  return {
    toU: (x: number) => (x - area.x0) / w,
    toV: (z: number) => (z - area.z0) / d,
    toX: (u: number) => area.x0 + u * w,
    toZ: (v: number) => area.z0 + v * d,
    /** Metres of a relative length. */
    unit: Math.max(w, d),
  };
}

/**
 * The visible layers of a recipe, ready to sample over an area.
 * Lengths of the shapes are fractions of the larger side: the shapes are
 * worked out in a square frame of that side (see ShapeFrame).
 * @param recipe The recipe.
 * @param area The terrain's area.
 * @param blobs The recipe's arrays (painted shapes).
 * @returns The layers, bottom first.
 */
export function composeLayers(recipe: ReliefRecipe, area: ReliefArea, blobs: ShapeBlobs = {}): ComposedLayer[] {
  const f = areaFrame(area);
  const frame = { sx: (area.x1 - area.x0) / f.unit, sz: (area.z1 - area.z0) / f.unit };
  return recipe.layers
    .filter((l) => l.visible && l.strength > 0 && l.shapes.length > 0)
    .map((l) => {
      const w: Weight = shapesWeight(l.shapes, blobs, frame);
      const strength = Math.min(Math.max(l.strength, 0), 1);
      return {
        height: heightField({ ...l.relief, biomes: undefined }, area, null, []),
        weight: (x: number, z: number) => w(f.toU(x), f.toV(z)) * strength,
        blend: l.blend,
      };
    });
}

/**
 * The ground after one layer.
 * @param ground Height so far.
 * @param target The layer's height.
 * @param weight The layer's weight there (0–1).
 * @param blend How the layer meets the ground.
 * @returns The new height.
 */
export function blendHeight(ground: number, target: number, weight: number, blend: LayerBlend): number {
  if (weight <= 0) return ground;
  switch (blend) {
    case 'replace': return ground + (target - ground) * weight;
    case 'add': return ground + target * weight;
    case 'raise': return target > ground ? ground + (target - ground) * weight : ground;
    case 'carve': return target < ground ? ground + (target - ground) * weight : ground;
  }
}

/**
 * The height of composed layers at a point, from flat ground at 0.
 * @param layers The composed layers, bottom first.
 * @param x World x.
 * @param z World z.
 * @returns The height.
 */
export function heightAt(layers: ComposedLayer[], x: number, z: number): number {
  let h = 0;
  for (const l of layers) {
    const w = l.weight(x, z);
    if (w > 0) h = blendHeight(h, l.height(x, z), w, l.blend);
  }
  return h;
}
