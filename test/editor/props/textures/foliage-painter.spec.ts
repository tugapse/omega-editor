import { FOLIAGE_PRESETS } from 'src/editor/props/generators/tree/foliage-presets';
import { DEFAULT_FOLIAGE, DEFAULT_TREE_RECIPE, Foliage, LEAF_FORMS, LEAF_LAYOUTS, TreeLeafShape } from 'src/editor/props/prop-types';
import { PropDefaults } from 'src/editor/props/prop-defaults';
import { PropDocumentFile } from 'src/editor/props/prop-document-file';
import { TreeTexture } from 'src/editor/props/textures/tree-texture';
import { LeafOutline } from 'src/editor/props/textures/leaf-outline';

/** Part of the leaf tile that is not cut out. */
function cover(foliage: Partial<Foliage>, leafShape: TreeLeafShape = 'cards'): number {
  const t = TreeTexture.draw({ ...DEFAULT_TREE_RECIPE, leafShape, foliage: { ...DEFAULT_FOLIAGE, ...foliage } }, 3, 64);
  let n = 0;
  for (let y = 0; y < 64; y++) for (let x = 64; x < 128; x++) if (t.pixels[(y * 128 + x) * 4 + 3]) n++;
  return n / 4096;
}

describe('tree foliage', () => {
  it('draws every form in every arrangement, leaving holes', () => {
    for (const form of LEAF_FORMS) {
      for (const layout of LEAF_LAYOUTS) {
        const c = cover({ form, layout });
        expect(c).withContext(`${form} ${layout}`).toBeGreaterThan(0.01);
        expect(c).withContext(`${form} ${layout}`).toBeLessThan(0.97);
      }
    }
  });

  it('covers more with more, longer or wider leaves', () => {
    const base = cover({ count: 10 });
    expect(cover({ count: 40 })).toBeGreaterThan(base);
    expect(cover({ count: 10, length: 0.5 })).toBeGreaterThan(base);
    expect(cover({ count: 10, width: 2 })).toBeGreaterThan(base);
    expect(cover({ count: 10, teeth: 1 })).toBeLessThan(base);
  });

  it('has the main vein in the middle and the outside past the edge', () => {
    for (const form of LEAF_FORMS) {
      expect(LeafOutline.reach(form, 0, 0, 0)).toBe(0);
      expect(LeafOutline.reach(form, 0, 3, 0)).toBeGreaterThan(1);
      expect(LeafOutline.reach(form, 1.1, 0, 0)).toBe(Infinity);
    }
  });

  it('draws on clumps only when asked, and never cuts them', () => {
    const make = (f: Partial<Foliage>) => TreeTexture.draw({ ...DEFAULT_TREE_RECIPE, leafShape: 'clumps', foliage: { ...DEFAULT_FOLIAGE, ...f } }, 1, 32).pixels;
    expect(make({ form: 'maple' })).toEqual(make({}));
    expect(make({ onClumps: true })).not.toEqual(make({}));
    expect(cover({ onClumps: true }, 'clumps')).toBe(1);
  });

  it('is kept in the document, with limits, and old trees get the default', () => {
    const doc = PropDefaults.create('tree');
    for (const { foliage } of FOLIAGE_PRESETS) {
      (doc.recipe as any).foliage = { ...foliage, onClumps: true };
      expect(PropDocumentFile.read(PropDocumentFile.write(doc))).toEqual(doc);
    }
    expect((PropDocumentFile.from({ category: 'tree', generator: 'tree', recipe: {} }).recipe as any).foliage).toEqual(DEFAULT_FOLIAGE);
    const odd = PropDocumentFile.from({ category: 'tree', generator: 'tree', recipe: { foliage: { form: 'square', count: 1e9, lift: -400 } } });
    expect((odd.recipe as any).foliage).toEqual({ ...DEFAULT_FOLIAGE, count: 160, lift: -90 });
  });
});
