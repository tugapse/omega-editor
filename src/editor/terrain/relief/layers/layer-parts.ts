import { LayerShape, ShapeKind } from './layer-types';

/** Makes the parts of a relief recipe: layer ids and shapes with starting values. */
export class LayerParts {
  /**
   * A new id for a layer.
   * @returns A short random id.
   */
  static id(): string {
    return Math.random().toString(36).slice(2, 10);
  }

  /**
   * A shape of a kind with starting values, centred on the terrain.
   * @param kind The kind of shape.
   * @param seed Seed for its noise.
   * @param paintedBlob Name of the binary array, for painted shapes.
   * @returns The shape.
   */
  static shape(kind: ShapeKind, seed = 1, paintedBlob = 'painted'): LayerShape {
    switch (kind) {
      case 'whole': return { kind };
      case 'band': return { kind, edge: 'far', full: 0.15, reach: 0.4, from: 0, to: 1, fade: 0, wobble: 0.08, wobbleScale: 0.18, seed };
      case 'blob': return { kind, x: 0.5, z: 0.5, radius: 0.12, edge: 0.05, aspect: 1, rotation: 0, roughness: 0.25, seed };
      case 'path': return { kind, points: [[0.2, 0.2], [0.5, 0.5], [0.8, 0.8]], width: 0.012, edge: 0.03, wobble: 0.004, seed };
      case 'painted': return { kind, size: 256, blob: paintedBlob };
    }
  }
}
