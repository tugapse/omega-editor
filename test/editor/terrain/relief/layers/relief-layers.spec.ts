import { RELIEF_DEFAULT } from 'src/editor/terrain/relief/relief-options';
import { LayerComposition } from 'src/editor/terrain/relief/layers/layer-composition';
import { ReliefLayer, ReliefRecipe } from 'src/editor/terrain/relief/layers/layer-types';
import { HeightBands } from 'src/editor/terrain/relief/layers/height-band';
import { LayerParts } from 'src/editor/terrain/relief/layers/layer-parts';
import { ShapeWeights } from 'src/editor/terrain/relief/layers/shape-weights';
import { RecipeDocument } from 'src/editor/terrain/relief/layers/recipe-document';
import { RecipeEditor } from 'src/editor/terrain/relief/layers/recipe-editor';
import { ValleyRecipe } from 'src/editor/terrain/relief/layers/valley-recipe';
import { BlobPack } from '@editor/assets/documents/blob-pack';

const flatRelief = (base: number) => ({ ...RELIEF_DEFAULT, amplitude: 0, base });
const layer = (over: Partial<ReliefLayer>): ReliefLayer =>
  ({ id: 'l', name: 'L', visible: true, relief: flatRelief(10), blend: 'replace', strength: 1, shapes: [{ kind: 'whole' }], ...over });
const area = { x0: -50, z0: -50, x1: 50, z1: 50 };

describe('relief layer shapes', () => {
  it('bands are full near their edge and gone past their reach', () => {
    const w = ShapeWeights.of({ ...(LayerParts.shape('band') as any), edge: 'far', full: 0.2, reach: 0.4, wobble: 0 });
    expect(w(0.5, 0.95)).toBe(1);
    expect(w(0.5, 0.5)).toBe(0);
    expect(w(0.5, 0.7)).toBeGreaterThan(0);
    expect(w(0.5, 0.7)).toBeLessThan(1);
    const near = ShapeWeights.of({ ...(LayerParts.shape('band') as any), edge: 'near', full: 0.2, reach: 0.4, wobble: 0 });
    expect(near(0.5, 0.05)).toBe(1);
  });

  it('bands can cover only part of their edge', () => {
    const w = ShapeWeights.of({ ...(LayerParts.shape('band') as any), edge: 'left', full: 0.3, reach: 0.5, from: 0.5, to: 1, fade: 0.1, wobble: 0 });
    expect(w(0.1, 0.8)).toBe(1);
    expect(w(0.1, 0.3)).toBe(0);
  });

  it('blobs are full inside, soft at the rim and empty outside', () => {
    const w = ShapeWeights.of({ kind: 'blob', x: 0.5, z: 0.5, radius: 0.2, edge: 0.1, aspect: 1, rotation: 0, roughness: 0, seed: 1 });
    expect(w(0.5, 0.5)).toBe(1);
    expect(w(0.65, 0.5)).toBeGreaterThan(0);
    expect(w(0.65, 0.5)).toBeLessThan(1);
    expect(w(0.75, 0.5)).toBe(0);
  });

  it('turns and squashes blobs', () => {
    const wide = ShapeWeights.of({ kind: 'blob', x: 0.5, z: 0.5, radius: 0.2, edge: 0.01, aspect: 0.5, rotation: 0, roughness: 0, seed: 1 });
    expect(wide(0.65, 0.5)).toBe(1);
    expect(wide(0.5, 0.65)).toBe(0);
    const turned = ShapeWeights.of({ kind: 'blob', x: 0.5, z: 0.5, radius: 0.2, edge: 0.01, aspect: 0.5, rotation: 90, roughness: 0, seed: 1 });
    expect(turned(0.5, 0.65)).toBe(1);
    expect(turned(0.65, 0.5)).toBe(0);
  });

  it('paths follow their points', () => {
    const w = ShapeWeights.of({ kind: 'path', points: [[0, 0.5], [1, 0.5]], width: 0.02, edge: 0.05, wobble: 0, seed: 1 });
    expect(w(0.3, 0.5)).toBe(1);
    expect(w(0.3, 0.6)).toBe(0);
  });

  it('painted maps are read bilinearly', () => {
    const map = new Uint8Array([0, 255, 0, 255]);
    const w = ShapeWeights.of({ kind: 'painted', size: 2, blob: 'm' }, { m: map });
    expect(w(0, 0)).toBe(0);
    expect(w(1, 0)).toBe(1);
    expect(w(0.5, 0.5)).toBeCloseTo(0.5, 5);
    expect(ShapeWeights.of({ kind: 'painted', size: 2, blob: 'missing' })(0.5, 0.5)).toBe(0);
  });

  it('a set of shapes takes the strongest, and no shape is nowhere', () => {
    const a = { kind: 'blob' as const, x: 0.2, z: 0.5, radius: 0.1, edge: 0.01, aspect: 1, rotation: 0, roughness: 0, seed: 1 };
    const w = ShapeWeights.strongest([a, { ...a, x: 0.8 }]);
    expect(w(0.2, 0.5)).toBe(1);
    expect(w(0.8, 0.5)).toBe(1);
    expect(w(0.5, 0.5)).toBe(0);
    expect(ShapeWeights.strongest([])(0.5, 0.5)).toBe(0);
  });

  it('keeps shapes round on a terrain twice as wide as deep', () => {
    const w = ShapeWeights.strongest([{ kind: 'blob', x: 0.5, z: 0.5, radius: 0.1, edge: 0.001, aspect: 1, rotation: 0, roughness: 0, seed: 1 }], {}, { sx: 1, sz: 0.5 });
    // 0.09 of the larger side is inside along x (0.09 of u) and along z (0.18 of v).
    expect(w(0.59, 0.5)).toBe(1);
    expect(w(0.5, 0.68)).toBe(1);
    expect(w(0.5, 0.72)).toBe(0);
  });
});

describe('relief layer composition', () => {
  it('blends each way', () => {
    expect(LayerComposition.blend(10, 20, 0.5, 'replace')).toBe(15);
    expect(LayerComposition.blend(10, 20, 0.5, 'add')).toBe(20);
    expect(LayerComposition.blend(10, 20, 1, 'raise')).toBe(20);
    expect(LayerComposition.blend(30, 20, 1, 'raise')).toBe(30);
    expect(LayerComposition.blend(10, -5, 1, 'carve')).toBe(-5);
    expect(LayerComposition.blend(-10, -5, 1, 'carve')).toBe(-10);
    expect(LayerComposition.blend(10, 99, 0, 'replace')).toBe(10);
  });

  it('builds from flat ground, bottom first, skipping hidden and empty layers', () => {
    const recipe: ReliefRecipe = {
      layers: [
        layer({ relief: flatRelief(10) }),
        layer({ relief: flatRelief(50), visible: false }),
        layer({ relief: flatRelief(50), shapes: [] }),
        layer({ relief: flatRelief(4), blend: 'add', strength: 0.5 }),
      ],
    };
    const layers = new LayerComposition(recipe, area);
    expect(layers.count).toBe(2);
    expect(layers.heightAt(0, 0)).toBeCloseTo(12, 4);
    expect(new LayerComposition({ layers: [] }, area).heightAt(0, 0)).toBe(0);
  });

  it('limits a whole terrain layer to heights of the ground below it', () => {
    const at = (base: number, heights: any) => new LayerComposition({
      layers: [layer({ relief: flatRelief(base) }), layer({ relief: flatRelief(5), blend: 'add', shapes: [{ kind: 'whole', heights }] })],
    }, area).heightAt(0, 0);
    const band = { from: 20, to: 40, fade: 10 };
    expect([at(5, band), at(20, band), at(30, band), at(40, band), at(55, band)].map((h) => +h.toFixed(3))).toEqual([5, 25, 35, 45, 55]);
    expect(at(15, band)).toBeCloseTo(17.5, 3);
    expect(at(500, { from: 20, to: null, fade: 0 })).toBeCloseTo(505, 3);
    expect(at(19, { from: 20, to: null, fade: 0 })).toBeCloseTo(19, 3);
    expect(at(30, { from: 40, to: 20, fade: 0 })).toBeCloseTo(35, 3);
  });

  it('a height limit does not hold back the other shapes of the layer', () => {
    const w = ShapeWeights.strongest([
      { kind: 'whole', heights: { from: 50, to: null, fade: 0 } },
      { kind: 'blob', x: 0.5, z: 0.5, radius: 0.1, edge: 0.01, aspect: 1, rotation: 0, roughness: 0, seed: 1 },
    ]);
    expect(w(0.5, 0.5, 0)).toBe(1);
    expect(w(0.9, 0.9, 0)).toBe(0);
    expect(w(0.9, 0.9, 60)).toBe(1);
  });

  it('the valley recipe has mountains at the far edge, a river below the floor and a flat mesa', () => {
    const big = { x0: 0, z0: 0, x1: 1024, z1: 1024 };
    const layers = new LayerComposition(ValleyRecipe.create(), big);
    const far = layers.heightAt(512, 1000), floor = layers.heightAt(300, 200);
    expect(far).toBeGreaterThan(60);
    expect(Math.abs(floor)).toBeLessThan(20);
    expect(layers.heightAt(0.596 * 1024, 0.469 * 1024)).toBeLessThan(0);
    const mesa = [layers.heightAt(230, 500), layers.heightAt(240, 505)];
    expect(mesa[0]).toBeGreaterThan(45);
    expect(Math.abs(mesa[0] - mesa[1])).toBeLessThan(3);
  });
});

describe('relief recipe documents', () => {
  it('reads back what it writes, without a binary when nothing is painted', () => {
    const recipe = ValleyRecipe.create();
    const { text, bytes } = RecipeDocument.write(recipe, {}, 'V.relief.bin');
    expect(bytes).toBeNull();
    const back = RecipeDocument.read(text);
    expect(back.blobs).toBeNull();
    expect(back.recipe).toEqual(recipe);
  });

  it('keeps the painted maps a shape uses in the binary', () => {
    const recipe: ReliefRecipe = { layers: [layer({ shapes: [{ kind: 'painted', size: 2, blob: 'a' }] })] };
    const a = new Uint8Array([1, 2, 3, 4]);
    const { text, bytes } = RecipeDocument.write(recipe, { a, unused: new Uint8Array(9) }, RecipeDocument.binName('V.relief'));
    const back = RecipeDocument.read(text);
    expect(back.blobs!.file).toBe('V.relief.bin');
    expect(Object.keys(back.blobs!.entries)).toEqual(['a']);
    expect(Array.from(BlobPack.unpack(bytes!, back.blobs!)['a'])).toEqual([1, 2, 3, 4]);
  });

  it('keeps height limits, and drops those that limit nothing', () => {
    const heights = { from: null, to: 80, fade: 15 };
    const recipe: ReliefRecipe = { layers: [layer({ shapes: [{ kind: 'whole', heights }, { kind: 'whole' }] })] };
    expect(RecipeDocument.read(RecipeDocument.write(recipe, {}, 'x.bin').text).recipe.layers[0].shapes).toEqual(recipe.layers[0].shapes);
    expect(HeightBands.read({ from: 'x', fade: 3 })).toBeUndefined();
    expect(HeightBands.read({ from: 1, fade: -4 })).toEqual({ from: 1, to: null, fade: 0 });
    expect(HeightBands.with(heights, { to: null })).toBeUndefined();
  });

  it('repairs damaged fields and drops unknown shapes', () => {
    const text = JSON.stringify({
      format: 'omega.relief', version: 1,
      data: { layers: [{ name: 7, blend: 'melt', strength: 9, relief: { amplitude: 'x', base: 3 }, shapes: [{ kind: 'star' }, { kind: 'blob', radius: -1, x: 'a' }] }] },
    });
    const l = RecipeDocument.read(text).recipe.layers[0];
    expect(l.name).toBe('Layer 1');
    expect(l.blend).toBe('replace');
    expect(l.strength).toBe(1);
    expect(l.relief.base).toBe(3);
    expect(l.relief.amplitude).toBe(RELIEF_DEFAULT.amplitude);
    expect(l.shapes.length).toBe(1);
    expect(l.shapes[0]).toEqual(jasmine.objectContaining({ kind: 'blob', radius: 0, x: 0.5 }));
    expect(l.id).toBeTruthy();
  });
});

describe('relief recipe edits', () => {
  const base = (): ReliefRecipe => ({ layers: [layer({ id: 'a', name: 'A' }), layer({ id: 'b', name: 'B' }), layer({ id: 'c', name: 'C' })] });

  it('moves, duplicates and removes layers without touching the original', () => {
    const r = base();
    expect(RecipeEditor.moveLayer(r, 0, 1).layers.map((l) => l.id)).toEqual(['b', 'a', 'c']);
    expect(RecipeEditor.moveLayer(r, 2, 1)).toBe(r);
    const d = RecipeEditor.duplicateLayer(r, 1, 'copy');
    expect(d.layers.map((l) => l.name)).toEqual(['A', 'B', 'B copy', 'C']);
    expect(d.layers[2].id).not.toBe('b');
    expect(RecipeEditor.removeLayer(r, 0).layers.length).toBe(2);
    expect(r.layers.map((l) => l.id)).toEqual(['a', 'b', 'c']);
  });

  it('adds, changes and removes shapes, keeping their kind', () => {
    let r = RecipeEditor.addShape(base(), 0, 'blob');
    expect(r.layers[0].shapes.map((s) => s.kind)).toEqual(['whole', 'blob']);
    r = RecipeEditor.updateShape(r, 0, 1, { radius: 0.3, kind: 'path' } as any);
    expect(r.layers[0].shapes[1]).toEqual(jasmine.objectContaining({ kind: 'blob', radius: 0.3 }));
    expect(RecipeEditor.removeShape(r, 0, 0).layers[0].shapes.map((s) => s.kind)).toEqual(['blob']);
  });

  it('names painted maps so they do not clash', () => {
    let r = base();
    expect(RecipeEditor.freePaintedName(r)).toBe('painted');
    r = RecipeEditor.addShape(r, 0, 'painted', RecipeEditor.freePaintedName(r));
    expect(RecipeEditor.freePaintedName(r)).toBe('painted-2');
  });
});
