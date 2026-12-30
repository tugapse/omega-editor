import { PropBake } from '@editor/props/bake/prop-bake';
import { PropVertices, VERTEX_FLOATS } from '@editor/props/format/prop-vertices';
import { RockBox, FACES } from '@editor/props/generators/rock/rock-box';
import { ROCK_STARTS, RockKinds } from '@editor/props/generators/rock/rock-kinds';
import { RockSurface } from '@editor/props/generators/rock/rock-surface';
import { PropDefaults } from '@editor/props/prop-defaults';
import { PropDocumentFile } from '@editor/props/prop-document-file';
import { DEFAULT_ROCK_RECIPE, PropDocument, RockRecipe } from '@editor/props/prop-types';

const doc = (recipe: Partial<RockRecipe> = {}, rest: Partial<PropDocument> = {}): PropDocument => ({ ...PropDefaults.create('rock'), ...rest, recipe: { ...DEFAULT_ROCK_RECIPE, detail: 2, ...recipe } });

describe('The rock generator', () => {
  it('makes a rock of about its size in metres, standing on the ground', () => {
    for (const { id, category, recipe } of ROCK_STARTS) {
      const g = PropBake.geometry({ ...PropDefaults.create(category), recipe, variants: 1, lod: { levels: 1, distances: [] } }), { height, radius } = g.footprint, wide = recipe.count > 1 ? recipe.spread : Math.hypot(recipe.width, recipe.depth);
      expect(height).withContext(id).toBeGreaterThan(recipe.height * 0.6);
      expect(height).withContext(id).toBeLessThan(recipe.height * 1.6);
      expect(radius * 2).withContext(id).toBeLessThan(wide * 1.5);
      const v = g.meshes[0].mesh.vertices;
      let low = Infinity;
      for (let o = 0; o < v.length; o += VERTEX_FLOATS) low = Math.min(low, v[o + 1]);
      expect(low).withContext(id).toBeCloseTo(0, 1);
    }
  });

  it('is closed: its faces meet along their edges, with the same normals', () => {
    const { mesh } = PropBake.geometry(doc(), true).meshes[0], normals = new Map<string, number[]>(), edges = new Map<string, number>(), key = (i: number) => [0, 1, 2].map((k) => Math.round(mesh.vertices[i * VERTEX_FLOATS + k] * 1000)).join();
    for (let i = 0; i < PropVertices.count(mesh); i++) {
      const n = Array.from(mesh.vertices.subarray(i * VERTEX_FLOATS + 3, i * VERTEX_FLOATS + 6)), other = normals.get(key(i));
      if (other) n.forEach((v, k) => expect(v).toBeCloseTo(other[k], 4)); else normals.set(key(i), n);
    }
    for (let t = 0; t < mesh.indices.length; t += 3) {
      for (let k = 0; k < 3; k++) {
        const [a, b] = [key(mesh.indices[t + k]), key(mesh.indices[t + ((k + 1) % 3)])];
        if (a !== b) edges.set([a, b].sort().join('|'), (edges.get([a, b].sort().join('|')) ?? 0) + 1);
      }
    }
    // Only the foot, on the ground, is open.
    const open = [...edges].filter(([, n]) => n === 1).map(([e]) => e.split('|').map((p) => Number(p.split(',')[1])));
    expect(open.length).toBeGreaterThan(0);
    for (const [a, b] of open) expect(Math.max(a, b)).toBeLessThan(DEFAULT_ROCK_RECIPE.height * 1000 * 0.2);
  });

  it('gives each variant a place of its own in the texture', () => {
    for (const rocks of [1, 2, 3, 4, 8]) {
      const rects = Array.from({ length: rocks }, (_, rock) => Array.from({ length: FACES }, (_, face) => RockBox.rect(rocks, rock, face, DEFAULT_ROCK_RECIPE))).flat();
      rects.forEach(([l, t, r, b], i) => {
        expect(l < r && t < b && l > 0 && t > 0 && r < 1 && b < 1).toBeTrue();
        rects.slice(i + 1).forEach(([l2, t2, r2, b2]) => expect(l < r2 && l2 < r && t < b2 && t2 < b).toBeFalse());
      });
    }
  });

  it('goes on past the edge of a face onto the next', () => {
    const s = new RockSurface(DEFAULT_ROCK_RECIPE, 3), a = s.at(0, 1.02, 0.5, true, RockSurface.point()), b = s.at(1, 0.02 / (DEFAULT_ROCK_RECIPE.depth / DEFAULT_ROCK_RECIPE.depth), 0.5, true, RockSurface.point());
    for (const k of ['x', 'y', 'z'] as const) expect(a[k]).toBeCloseTo(b[k], 6);
  });

  it('opens the rocks saved before they had their size in metres', () => {
    const { recipe } = PropDocumentFile.from({ category: 'rock', generator: 'rock', recipe: { detail: 2, lumps: 0.28, chips: 0.1, flatBottom: 0.45, faceted: true, squash: 0.5, stretch: 1.5, color: '#112233', darkColor: '#000000', moss: 0.4, mossColor: '#5b6b34' } }), r = recipe as RockRecipe;
    expect([r.width, r.height, r.depth]).toEqual([9, 3, 6]);
    expect([r.color, r.moss]).toEqual(['#112233', 0.4]);
    expect(PropDocumentFile.from({ category: 'stone', recipe: { squash: 0.6 } }).recipe).toEqual(jasmine.objectContaining({ width: 0.25, height: 0.15 }));
    for (const s of ROCK_STARTS) expect(PropDocumentFile.from({ category: s.category, generator: 'rock', recipe: s.recipe }).recipe).withContext(s.id).toEqual(s.recipe);
  });

  it('knows the kind it was started from, whatever its size and colours', () => {
    for (const s of ROCK_STARTS) expect(RockKinds.of({ ...s.recipe, width: 5, color: '#ff0000', moss: 1 })?.id).toBe(s.id);
    expect(RockKinds.of({ ...DEFAULT_ROCK_RECIPE, cuts: 1 })).toBeNull();
    expect(RockKinds.for('stone').length).toBe(6);
  });
});
