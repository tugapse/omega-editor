import { ReliefArea, TerrainRelief } from 'omega-game-engine';
import { AreaFrame } from './area-frame';
import { LayerBlend, ReliefLayer, ReliefRecipe } from './layer-types';
import { ShapeBlobs, Weight, ShapeWeights } from './shape-weights';

/** A layer made ready to sample: its height field and weight in world metres. */
interface ComposedLayer {
  height: (x: number, z: number) => number;
  /** Weight at world (x, z) over ground of that height, strength included. */
  weight: (x: number, z: number, ground: number) => number;
  blend: LayerBlend;
}

/**
 * The height a recipe gives at a point: its visible layers applied from flat
 * ground, bottom first, each blended by its shapes' weight and its strength.
 * Lengths of the shapes are fractions of the area's larger side.
 */
export class LayerComposition {
  private readonly frame: AreaFrame;
  private readonly layers: ComposedLayer[];

  /**
   * @param recipe The recipe.
   * @param area The terrain's area.
   * @param blobs The recipe's arrays (painted shapes).
   */
  constructor(recipe: ReliefRecipe, private readonly area: ReliefArea, private readonly blobs: ShapeBlobs = {}) {
    this.frame = new AreaFrame(area);
    this.layers = recipe.layers
      .filter((l) => l.visible && l.strength > 0 && l.shapes.length > 0)
      .map((l) => this.compose(l));
  }

  /** How many layers are applied. */
  get count(): number {
    return this.layers.length;
  }

  /** The height at world (x, z), from flat ground at 0. */
  heightAt(x: number, z: number): number {
    let h = 0;
    for (const l of this.layers) {
      const w = l.weight(x, z, h);
      if (w > 0) h = LayerComposition.blend(h, l.height(x, z), w, l.blend);
    }
    return h;
  }

  /**
   * The ground after one layer.
   * @param ground Height so far.
   * @param target The layer's height.
   * @param weight The layer's weight there (0–1).
   * @param blend How the layer meets the ground.
   * @returns The new height.
   */
  static blend(ground: number, target: number, weight: number, blend: LayerBlend): number {
    if (weight <= 0) return ground;
    switch (blend) {
      case 'replace': return ground + (target - ground) * weight;
      case 'add': return ground + target * weight;
      case 'raise': return target > ground ? ground + (target - ground) * weight : ground;
      case 'carve': return target < ground ? ground + (target - ground) * weight : ground;
    }
  }

  private compose(l: ReliefLayer): ComposedLayer {
    const { frame } = this;
    const w: Weight = ShapeWeights.strongest(l.shapes, this.blobs, frame.proportions);
    const strength = Math.min(Math.max(l.strength, 0), 1);
    return {
      height: TerrainRelief.heightField({ ...l.relief, biomes: undefined }, this.area, null, []),
      weight: (x, z, ground) => w(frame.toU(x), frame.toV(z), ground) * strength,
      blend: l.blend,
    };
  }
}
