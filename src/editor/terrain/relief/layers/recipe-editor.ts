import { RELIEF_DEFAULT } from '../terrain-generator';
import { LayerShape, ReliefLayer, ReliefRecipe, ShapeKind } from './layer-types';
import { LayerParts } from './layer-parts';

/**
 * Edits of a relief recipe. Each returns a new recipe and leaves the one it
 * was given alone, so the inspector can keep the old one for undo or compare.
 */
export class RecipeEditor {
  /** An empty recipe. */
  static empty(): ReliefRecipe {
    return { layers: [] };
  }

  /**
   * A layer with starting values.
   * @param name Its name.
   * @param first Whether it is the first of the stack (covers the whole terrain).
   * @returns The layer.
   */
  static newLayer(name: string, first: boolean): ReliefLayer {
    return {
      id: LayerParts.id(),
      name,
      visible: true,
      relief: { ...RELIEF_DEFAULT, seed: Math.floor(Math.random() * 100000) },
      blend: 'replace',
      strength: 1,
      shapes: [first ? LayerParts.shape('whole') : LayerParts.shape('blob', Math.floor(Math.random() * 1000))],
    };
  }

  /**
   * Adds a layer on top.
   * @returns The new recipe.
   */
  static addLayer(r: ReliefRecipe, layer: ReliefLayer): ReliefRecipe {
    return { ...r, layers: [...r.layers, layer] };
  }

  /**
   * Removes a layer.
   * @returns The new recipe.
   */
  static removeLayer(r: ReliefRecipe, index: number): ReliefRecipe {
    return { ...r, layers: r.layers.filter((_, k) => k !== index) };
  }

  /**
   * Moves a layer up (+1) or down (−1) the stack.
   * @returns The new recipe (the same when it cannot move).
   */
  static moveLayer(r: ReliefRecipe, index: number, by: number): ReliefRecipe {
    const to = index + by;
    if (index < 0 || index >= r.layers.length || to < 0 || to >= r.layers.length) return r;
    const layers = [...r.layers];
    const [l] = layers.splice(index, 1);
    layers.splice(to, 0, l);
    return { ...r, layers };
  }

  /**
   * A copy of a layer right above it.
   * @param suffix Added to the copy's name.
   * @returns The new recipe.
   */
  static duplicateLayer(r: ReliefRecipe, index: number, suffix: string): ReliefRecipe {
    const l = r.layers[index];
    if (!l) return r;
    const copy: ReliefLayer = { ...structuredClone(l), id: LayerParts.id(), name: `${l.name} ${suffix}`.trim() };
    const layers = [...r.layers];
    layers.splice(index + 1, 0, copy);
    return { ...r, layers };
  }

  /**
   * Changes fields of a layer.
   * @returns The new recipe.
   */
  static updateLayer(r: ReliefRecipe, index: number, change: Partial<ReliefLayer>): ReliefRecipe {
    if (!r.layers[index]) return r;
    return { ...r, layers: r.layers.map((l, k) => (k === index ? { ...l, ...change } : l)) };
  }

  /**
   * Adds a shape of a kind to a layer.
   * @param paintedBlob Name for a painted shape's map.
   * @returns The new recipe.
   */
  static addShape(r: ReliefRecipe, index: number, kind: ShapeKind, paintedBlob = 'painted'): ReliefRecipe {
    const l = r.layers[index];
    if (!l) return r;
    return RecipeEditor.updateLayer(r, index, { shapes: [...l.shapes, LayerParts.shape(kind, Math.floor(Math.random() * 1000), paintedBlob)] });
  }

  /**
   * Removes a shape from a layer.
   * @returns The new recipe.
   */
  static removeShape(r: ReliefRecipe, index: number, shape: number): ReliefRecipe {
    const l = r.layers[index];
    if (!l) return r;
    return RecipeEditor.updateLayer(r, index, { shapes: l.shapes.filter((_, k) => k !== shape) });
  }

  /**
   * Changes fields of a shape (its kind stays).
   * @returns The new recipe.
   */
  static updateShape(r: ReliefRecipe, index: number, shape: number, change: Partial<LayerShape>): ReliefRecipe {
    const l = r.layers[index];
    if (!l?.shapes[shape]) return r;
    const shapes = l.shapes.map((s, k) => (k === shape ? ({ ...s, ...change, kind: s.kind } as LayerShape) : s));
    return RecipeEditor.updateLayer(r, index, { shapes });
  }

  /**
   * A name for a new painted map that no shape of the recipe uses yet.
   * @returns "painted", "painted-2"…
   */
  static freePaintedName(r: ReliefRecipe): string {
    const used = new Set(r.layers.flatMap((l) => l.shapes.flatMap((s) => (s.kind === 'painted' ? [s.blob] : []))));
    let name = 'painted';
    for (let k = 2; used.has(name); k++) name = `painted-${k}`;
    return name;
  }
}
