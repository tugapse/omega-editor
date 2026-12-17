/**
 * The "River valley" starter recipe: a wide valley floor, mountains along the
 * far edge and up the sides, a broad ridge, a mesa, a cliffed bluff, a knoll,
 * rocks at the near corners and a river into a lake.
 */
import { ReliefSettings } from '../terrain-generator';
import { BlobShape, LayerBlend, LayerShape, ReliefLayer, ReliefRecipe } from './layer-types';

/** The "River valley" starter recipe. */
export class ValleyRecipe {
  /**
   * A fresh copy of the river valley recipe.
   * @param name The name of each layer, by the part it makes.
   * @returns The recipe.
   */
  static create(name: (part: ValleyPart) => string = (part) => part): ReliefRecipe {
    next = 0;
    return {
      layers: [
        ValleyRecipe.layer(name('floor'), ValleyRecipe.relief({ seed: 7, scale: 520, amplitude: 12, base: 4, octaves: 4, persistence: 0.45, ridges: 0, sharpness: 1.6, warp: 0.3 }), [{ kind: 'whole' }]),
        ValleyRecipe.layer(name('range'), ValleyRecipe.relief({ seed: 11, scale: 360, amplitude: 300, base: 70, octaves: 6, persistence: 0.5, ridges: 0.8, sharpness: 1.9, warp: 0.35 }), [
          { kind: 'band', edge: 'far', full: 0.18, reach: 0.453, from: 0, to: 1, fade: 0, wobble: 0.088, wobbleScale: 0.176, seed: 3 },
          { kind: 'band', edge: 'left', full: 0.03, reach: 0.166, from: 0.586, to: 1, fade: 0.342, wobble: 0.059, wobbleScale: 0.137, seed: 5 },
          { kind: 'band', edge: 'right', full: 0.03, reach: 0.166, from: 0.586, to: 1, fade: 0.342, wobble: 0.059, wobbleScale: 0.137, seed: 6 },
        ]),
        ValleyRecipe.layer(name('ridge'), ValleyRecipe.relief({ seed: 23, scale: 300, amplitude: 110, base: 60, octaves: 5, persistence: 0.45, ridges: 0.35, sharpness: 1.3, warp: 0.2 }), [
          ValleyRecipe.blob(0.508, 0.635, 0.205, 0.166, 21, 0.2),
        ]),
        ValleyRecipe.layer(name('mesa'), ValleyRecipe.relief({ seed: 37, scale: 200, amplitude: 10, base: 55, octaves: 3, persistence: 0.4, ridges: 0, sharpness: 1, warp: 0.2 }), [
          ValleyRecipe.blob(0.225, 0.488, 0.093, 0.016, 31),
        ], 'raise'),
        ValleyRecipe.layer(name('bluff'), ValleyRecipe.relief({ seed: 43, scale: 180, amplitude: 14, base: 42, octaves: 3, persistence: 0.45, ridges: 0.2, sharpness: 1, warp: 0.2 }), [
          ValleyRecipe.blob(0.84, 0.459, 0.078, 0.014, 41),
        ], 'raise'),
        ValleyRecipe.layer(name('knoll'), ValleyRecipe.relief({ seed: 53, scale: 120, amplitude: 8, base: 16, octaves: 3, persistence: 0.4, ridges: 0, sharpness: 1, warp: 0 }), [
          ValleyRecipe.blob(0.322, 0.322, 0.037, 0.02, 51),
        ], 'raise'),
        ValleyRecipe.layer(name('rocks'), ValleyRecipe.relief({ seed: 71, scale: 160, amplitude: 60, base: 45, octaves: 5, persistence: 0.5, ridges: 0.5, sharpness: 1.2, warp: 0.3 }), [
          ValleyRecipe.blob(0.107, 0.059, 0.146, 0.107, 61, 0.3),
          ValleyRecipe.blob(0.908, 0.068, 0.137, 0.098, 67, 0.3),
        ]),
        ValleyRecipe.layer(name('river'), ValleyRecipe.relief({ seed: 91, scale: 200, amplitude: 1.5, base: -8, octaves: 2, persistence: 0.4, ridges: 0, sharpness: 1, warp: 0 }), [
          {
            kind: 'path',
            points: [[0.9375, 0.684], [0.859, 0.625], [0.781, 0.586], [0.684, 0.547], [0.596, 0.469], [0.527, 0.391], [0.459, 0.322], [0.41, 0.234], [0.391, 0.127], [0.42, 0]],
            width: 0.0098, edge: 0.0293, wobble: 0.0039, seed: 81,
          },
          { kind: 'blob', x: 0.781, z: 0.586, radius: 0.093, edge: 0.037, aspect: 55 / 95, rotation: 0, roughness: 0.15, seed: 83 },
        ], 'carve'),
      ],
    };
  }

  private static relief(r: Omit<ReliefSettings, 'island'> & { island?: number }): ReliefSettings {
    return { island: 0, ...r };
  }

  private static blob(x: number, z: number, radius: number, edge: number, seed: number, roughness = 0.28): BlobShape {
    return { kind: 'blob', x, z, radius, edge, aspect: 1 / 1.15, rotation: 0, roughness, seed };
  }

  private static layer(name: string, r: ReliefSettings, shapes: LayerShape[], blend: LayerBlend = 'replace'): ReliefLayer {
    return { id: `valley-${next++}`, name, visible: true, relief: r, blend, strength: 1, shapes };
  }
}

let next = 0;

/** The part of the valley a layer makes (its name is the caller's, localized). */
export type ValleyPart = 'floor' | 'range' | 'ridge' | 'mesa' | 'bluff' | 'knoll' | 'rocks' | 'river';

