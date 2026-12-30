import { GRASS_PRESETS } from 'omega-game-engine';
import { PropBake } from '@editor/props/bake/prop-bake';
import { PropBinReader } from '@editor/props/format/prop-bin-reader';
import { PropBinWriter } from '@editor/props/format/prop-bin-writer';
import { EXTRA, VERTEX_FLOATS, VERTEX_LAYOUT } from '@editor/props/format/prop-vertices';
import { GRASS_STARTS, GrassKindId, GrassKinds } from '@editor/props/generators/grass/grass-kinds';
import { PropDefaults } from '@editor/props/prop-defaults';
import { PropDocumentFile } from '@editor/props/prop-document-file';
import { GrassRecipe, PropDocument } from '@editor/props/prop-types';

const start = (id: GrassKindId): GrassRecipe => structuredClone(GRASS_STARTS.find((s) => s.id === id)!.recipe);
const grass = (recipe: GrassRecipe): PropDocument => ({ ...PropDefaults.create('grass'), recipe }) as PropDocument;
const triangles = (recipe: GrassRecipe, lod: number): number => PropBake.geometry(grass(recipe)).meshes.find((m) => m.variant === 0 && m.lod === lod)!.mesh.indices.length / 3;

describe('Grass generator', () => {
  it('bakes double-sided tufts with wind rising to the tip', () => {
    const doc = PropDefaults.create('grass'), baked = PropBake.geometry(doc), input = PropBake.binInput(doc, baked);
    expect(doc.generator).toBe('grass');
    expect(input.wind).toBe('grass');
    expect(input.doubleSided).toBeTrue();
    const { vertices } = baked.meshes[0].mesh, wind = VERTEX_LAYOUT.extra.offset + EXTRA.windLevel, v = VERTEX_LAYOUT.uv.offset + 1;
    for (let o = 0; o < vertices.length; o += VERTEX_FLOATS) expect(vertices[o + wind]).toBeCloseTo(vertices[o + v] ** 2, 5);
    expect(baked.footprint.height).toBeGreaterThan(0.5);
  });

  it('keeps fewer triangles further away, in every kind', () => {
    for (const { id, recipe } of GRASS_STARTS) {
      const [near, middle, far] = [0, 1, 2].map((lod) => triangles(recipe, lod));
      expect(middle).withContext(id).toBeLessThan(near);
      expect(far).withContext(id).toBeLessThan(middle);
    }
  });

  it('stays light enough for a field of it', () => {
    for (const { id, recipe } of GRASS_STARTS) {
      expect(triangles(recipe, 0)).withContext(id).toBeLessThan(260);
      expect(triangles(recipe, 2)).withContext(id).toBeLessThan(60);
    }
  });

  it('grows heads only on kinds with stems, on the right half of the texture', () => {
    const us = (recipe: GrassRecipe) => {
      const { vertices } = PropBake.geometry(grass(recipe)).meshes[0].mesh, out: number[] = [];
      for (let o = 0; o < vertices.length; o += VERTEX_FLOATS) out.push(vertices[o + VERTEX_LAYOUT.uv.offset]);
      return out;
    };
    const flowers = start('flowers'), bare: GrassRecipe = { ...flowers, heads: { ...flowers.heads, kind: 'none' } };
    expect(us(flowers).filter((u) => u > 0.5).length).toBe(flowers.heads.count * 5);
    expect(us(flowers).length).toBeGreaterThan(us(bare).length);
  });

  it('writes its height in metres and its average colour for the terrain', () => {
    const doc = grass(start('rushes')), { header } = PropBinReader.read(PropBinWriter.write(PropBake.binInput(doc, PropBake.geometry(doc))));
    expect(header.metres).toBe((doc.recipe as GrassRecipe).height);
    expect(header.tint!.length).toBe(3);
    for (const c of header.tint!) expect(c > 0 && c < 1).toBeTrue();
    const [red, green, blue] = header.tint!;
    expect(green).toBeGreaterThan(Math.max(red, blue));
  });
});

describe('Grass kinds', () => {
  it('start from those of the terrain', () => {
    const kind = GRASS_PRESETS.find((k) => k.name === 'Rushes')!, recipe = start('rushes');
    expect(recipe.height).toBe(kind.height);
    expect(recipe.width).toBeCloseTo(kind.width * 2, 3);
    expect(recipe.blades).toBe(kind.tuft.blades!);
    expect(recipe.color).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('are known by their recipe, also after its simple settings changed', () => {
    for (const { id, recipe } of GRASS_STARTS) expect(GrassKinds.isUntouched(recipe)).withContext(id).toBeTrue();
    const mine = { ...start('rushes'), height: 0.5, color: '#336622' };
    expect(GrassKinds.isUntouched(mine)).toBeFalse();
    expect(GrassKinds.of(mine)?.id).toBe('rushes');
    expect(GrassKinds.of({ ...mine, lean: 0.123 })).toBeNull();
  });

  it('are told apart from each other', () => {
    for (const { id, recipe } of GRASS_STARTS) expect(GrassKinds.of(recipe)?.id).toBe(id);
  });
});

describe('Grass files', () => {
  it('read back what was written, for every kind', () => {
    for (const { id, recipe } of GRASS_STARTS) {
      const doc = grass(recipe);
      expect(PropDocumentFile.read(PropDocumentFile.write(doc))).withContext(id).toEqual(doc);
    }
  });

  it('turn the shares of an old one into metres', () => {
    const recipe = PropDocumentFile.from({ category: 'grass', generator: 'grass', recipe: { blades: 9, width: 0.8, bladeWidth: 0.1 } }).recipe as GrassRecipe;
    expect(recipe.height).toBe(0.45);
    expect(recipe.width).toBeCloseTo(0.36);
    expect(recipe.blade).toBeCloseTo(0.036);
    expect(recipe.blades).toBe(9);
    expect(recipe.dry).toBe(0);
    expect(recipe.heads.kind).toBe('none');
  });

  it('refuse a generator their category cannot use', () => {
    expect(PropDocumentFile.from({ category: 'stone', generator: 'grass' }).generator).toBe('rock');
  });
});
