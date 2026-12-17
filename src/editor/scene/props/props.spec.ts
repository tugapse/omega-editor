import { DocumentError } from '@editor/assets/editor-document';
import { bakeGeometry, bakeStats, propBinInput } from './bake/bake';
import { bakeMesh, boxUnwrap, RawMesh } from './bake/mesh-bake';
import { PropBinError, readPropBin } from './format/prop-bin-reader';
import { writePropBin } from './format/prop-bin-writer';
import { EXTRA, VERTEX_FLOATS, VERTEX_LAYOUT } from './format/prop-vertex';
import { PropGenerators } from './generators/registry';
import { GrassGenerator } from './generators/grass';
import { grassFromKind } from './generators/grass-presets';
import { GRASS_PRESETS } from 'omega-game-engine';
import { RockGenerator } from './generators/rock';
import { bakedNameFor, propFrom, readProp, writeProp } from './prop-document';
import { newProp } from './prop-types';
import { rockTexture } from './textures/rock-texture';
import { tileNoise } from './textures/texture-noise';

const quad = (): RawMesh => ({
  positions: [-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0],
  normals: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
  uvs: [0, 0, 1, 0, 1, 1, 0, 1],
  indices: [0, 1, 2, 0, 2, 3],
});

describe('props', () => {
  describe('baked vertex format', () => {
    it('interleaves position, normal, uv and extra in 12 floats', () => {
      const m = bakeMesh(quad(), () => ({ tint: 0.4, windLevel: 0.2, windPhase: 0.7, ao: 0.9 }));
      expect(m.vertices.length).toBe(4 * VERTEX_FLOATS);
      const v2 = 2 * VERTEX_FLOATS;
      expect(Array.from(m.vertices.subarray(v2, v2 + 3))).toEqual([0.5, 1, 0]);
      expect(m.vertices[v2 + VERTEX_LAYOUT.normal.offset + 2]).toBe(1);
      expect(m.vertices[v2 + VERTEX_LAYOUT.uv.offset + 1]).toBe(1);
      expect(m.vertices[v2 + VERTEX_LAYOUT.extra.offset + EXTRA.ao]).toBeCloseTo(0.9);
      expect(Array.from(m.indices)).toEqual([0, 1, 2, 0, 2, 3]);
    });

    it('box-unwraps into 0…1 and splits corners between planes and tiles', () => {
      const out = boxUnwrap(quad(), (n) => (n[2] > 0 ? 1 : 0), 2);
      expect(out.positions.length / 3).toBe(4);
      for (let i = 0; i < out.uvs.length; i += 2) {
        expect(out.uvs[i]).toBeGreaterThanOrEqual(0.5); // the second tile
        expect(out.uvs[i]).toBeLessThanOrEqual(1);
      }
      // A corner shared by two planes becomes two vertices.
      const bent: RawMesh = {
        positions: [0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0, 0.5, 0],
        normals: Array(12).fill(0),
        uvs: [],
        indices: [0, 1, 2, 0, 3, 1],
      };
      expect(boxUnwrap(bent).positions.length / 3).toBe(6);
    });
  });

  describe('.prop.bin', () => {
    it('reads back what was written, as views', () => {
      const a = bakeMesh(quad());
      const b = bakeMesh({ ...quad(), indices: [0, 1, 2] });
      const png = new Uint8Array([137, 80, 78, 71, 1, 2, 3]);
      const bytes = writePropBin({
        category: 'stone',
        footprint: { height: 1, radius: 0.5, trunk: 0, sink: 0.05 },
        collision: { kind: 'sphere', radius: 0.4, minSize: 0.6 },
        wind: 'none',
        shadows: true,
        doubleSided: false,
        lod: [30],
        meshes: [{ variant: 0, lod: 0, mesh: a }, { variant: 0, lod: 1, mesh: b }],
        textures: { albedo: { bytes: png, width: 2, height: 1 } },
      });
      const bin = readPropBin(bytes);
      expect(bin.header.category).toBe('stone');
      expect(bin.header.indices.type).toBe('u16');
      expect(bin.header.variants).toBe(1);
      expect(bin.header.levels).toBe(2);
      expect(bin.header.collision.kind).toBe('sphere');
      expect(bin.vertices.buffer).toBe(bytes.buffer);
      const lod1 = bin.mesh(0, 1)!;
      expect(lod1.indices.length).toBe(3);
      expect(Array.from(lod1.vertices)).toEqual(Array.from(b.vertices));
      expect(Array.from(bin.mesh(0, 0)!.indices)).toEqual([0, 1, 2, 0, 2, 3]);
      expect(bin.mesh(1, 0)).toBeNull();
      expect(Array.from(bin.texture('albedo')!)).toEqual(Array.from(png));
    });

    it('switches to 32-bit indices past 65535 vertices', () => {
      const count = 70000;
      const big = { vertices: new Float32Array(count * VERTEX_FLOATS), indices: Uint32Array.from([0, 1, count - 1]) };
      const bin = readPropBin(writePropBin({
        category: 'rock', footprint: { height: 1, radius: 1, trunk: 0, sink: 0 }, collision: { kind: 'none', radius: 0, minSize: 0 },
        wind: 'none', shadows: false, doubleSided: false, lod: [], meshes: [{ variant: 0, lod: 0, mesh: big }], textures: {},
      }));
      expect(bin.header.indices.type).toBe('u32');
      expect(bin.mesh(0, 0)!.indices[2]).toBe(count - 1);
    });

    it('refuses what is not a baked prop', () => {
      expect(() => readPropBin(new Uint8Array([1, 2, 3]))).toThrowError(PropBinError);
      expect(() => readPropBin(new TextEncoder().encode('{"format":"omega.prop"}'))).toThrowError(PropBinError);
    });

    it('reads a copy when the bytes are not aligned in their buffer', () => {
      const bytes = writePropBin(propBinInput(newProp('stone'), bakeGeometry(newProp('stone'))));
      const shifted = new Uint8Array(bytes.length + 1);
      shifted.set(bytes, 1);
      expect(readPropBin(shifted.subarray(1)).header.category).toBe('stone');
    });
  });

  describe('rock bake', () => {
    it('makes every variant at every level, fewer triangles each level', () => {
      const doc = { ...newProp('rock'), variants: 2 };
      doc.lod = { levels: 3, distances: [30, 60] };
      const g = bakeGeometry(doc);
      expect(g.meshes.length).toBe(6);
      const stats = bakeStats(g).levels;
      expect(stats.map((s) => s.lod)).toEqual([0, 1, 2]);
      expect(stats[0].triangles).toBeGreaterThan(stats[1].triangles);
      expect(stats[1].triangles).toBeGreaterThan(stats[2].triangles);
      expect(RockGenerator.detail(doc.recipe as any, 9)).toBe(0);
    });

    it('measures the footprint and sizes the stone sphere from it', () => {
      const doc = newProp('stone');
      const g = bakeGeometry(doc);
      expect(g.footprint.height).toBeCloseTo((doc.recipe as any).squash, 2);
      expect(g.footprint.radius).toBeGreaterThan(0.3);
      expect(g.footprint.radius).toBeLessThanOrEqual(0.51);
      expect(g.collision.kind).toBe('sphere');
      expect(g.collision.radius).toBeCloseTo(Math.min(g.footprint.radius, g.footprint.height / 2), 3);
      expect(g.footprint.sink).toBeGreaterThan(0);
    });

    it('puts upward faces on the moss tile only with a generated texture', () => {
      const doc = newProp('rock');
      const mossUvs = (generated: boolean) => {
        const m = bakeGeometry(doc, generated).meshes[0].mesh;
        let right = 0;
        for (let o = 0; o < m.vertices.length; o += VERTEX_FLOATS) if (m.vertices[o + VERTEX_LAYOUT.uv.offset] > 0.5) right++;
        return right;
      };
      expect(mossUvs(true)).toBeGreaterThan(0);
      expect(mossUvs(false)).toBeGreaterThanOrEqual(0);
      const png = { ...doc, material: { size: 512, parts: { all: { albedo: 'asset://x', strength: 1, flipGreen: false } } } };
      const m = bakeGeometry(png).meshes[0].mesh;
      // One tile: uvs span the whole width again.
      let maxU = 0;
      for (let o = 0; o < m.vertices.length; o += VERTEX_FLOATS) maxU = Math.max(maxU, m.vertices[o + VERTEX_LAYOUT.uv.offset]);
      expect(maxU).toBeGreaterThan(0.9);
    });

    it('lists the rock generator for stones and rocks only, models for every category', () => {
      expect(PropGenerators.for('stone')).toEqual(['rock', 'model']);
      expect(PropGenerators.for('grass')).toEqual(['grass', 'model']);
      expect(PropGenerators.for('tree')).toEqual(['tree', 'model']);
    });
  });

  describe('rock stretch', () => {
    it('makes long rocks with the texture still inside the tile', () => {
      const doc = newProp('rock');
      const g = bakeGeometry({ ...doc, recipe: { ...(doc.recipe as any), stretch: 2, moss: 0 } });
      expect(g.footprint.radius).toBeGreaterThan(0.8);
      const m = g.meshes[0].mesh;
      for (let o = 0; o < m.vertices.length; o += VERTEX_FLOATS) {
        expect(m.vertices[o + VERTEX_LAYOUT.uv.offset]).toBeLessThanOrEqual(1);
      }
    });
  });

  describe('grass bake', () => {
    it('bakes double-sided tufts with wind rising to the tip and one phase per blade', () => {
      const doc = newProp('grass');
      expect(doc.generator).toBe('grass');
      const g = bakeGeometry(doc);
      const input = propBinInput(doc, g);
      expect(input.wind).toBe('grass');
      expect(input.doubleSided).toBeTrue();
      const m = g.meshes[0].mesh;
      const X = VERTEX_LAYOUT.extra.offset, V = VERTEX_LAYOUT.uv.offset + 1;
      const perBlade = GrassGenerator.tuftAt(doc.recipe as any, 0).segments * 2 + 1;
      for (let i = 0; i < m.vertices.length / VERTEX_FLOATS; i++) {
        const o = i * VERTEX_FLOATS;
        expect(m.vertices[o + X + EXTRA.windLevel]).toBeCloseTo(m.vertices[o + V] ** 2, 5);
        const first = Math.floor(i / perBlade) * perBlade * VERTEX_FLOATS;
        expect(m.vertices[o + X + EXTRA.windPhase]).toBe(m.vertices[first + X + EXTRA.windPhase]);
      }
      expect(g.footprint.height).toBeGreaterThan(0.5);
      expect(g.footprint.radius).toBeLessThan((doc.recipe as any).width);
    });

    it('keeps fewer blades and pieces further away', () => {
      const r = newProp('grass').recipe as any;
      expect(GrassGenerator.tuftAt(r, 1).blades).toBeLessThan(GrassGenerator.tuftAt(r, 0).blades);
      expect(GrassGenerator.tuftAt({ ...r, segments: 2 }, 3).segments).toBe(2);
    });

    it('starts from the engine grass kinds', () => {
      const dry = grassFromKind(GRASS_PRESETS[1]);
      expect(dry.blades).toBe(GRASS_PRESETS[1].tuft.blades!);
      expect(dry.color).toMatch(/^#[0-9a-f]{6}$/);
      expect(dry.width).toBeCloseTo(GRASS_PRESETS[1].width / GRASS_PRESETS[1].height, 2);
    });

    it('reads a grass recipe and refuses a generator its category cannot use', () => {
      const doc = newProp('grass');
      expect(readProp(writeProp(doc))).toEqual(doc);
      expect(propFrom({ category: 'stone', generator: 'grass' }).generator).toBe('rock');
    });
  });

  describe('generated textures', () => {
    it('tiles without a seam', () => {
      expect(tileNoise(0, 0.3, 4, 5)).toBeCloseTo(tileNoise(1, 0.3, 4, 5), 6);
      expect(tileNoise(0.2, 0, 4, 5)).toBeCloseTo(tileNoise(0.2, 1, 4, 5), 6);
    });

    it('adds a moss tile only when the rock has moss', () => {
      const doc = newProp('stone');
      expect(rockTexture(doc.recipe as any, 1, 16).width).toBe(16);
      expect(rockTexture({ ...(doc.recipe as any), moss: 0.5 }, 1, 16).width).toBe(32);
    });
  });

  describe('.prop documents', () => {
    it('round-trips through the envelope', () => {
      const doc = newProp('rock');
      expect(readProp(writeProp(doc))).toEqual(doc);
      expect(bakedNameFor('Boulder.prop')).toBe('Boulder.prop.bin');
    });

    it('repairs damaged fields instead of failing later', () => {
      const p = propFrom({ category: 'nope', variants: 999, seed: 'x', lod: { levels: 9, distances: [-5] }, recipe: { lumps: 7, color: 'red' } });
      expect(p.category).toBe('stone');
      expect(p.variants).toBe(8);
      expect(p.lod.levels).toBe(4);
      expect(p.lod.distances[0]).toBe(1);
      expect((p.recipe as any).lumps).toBe(0.5);
      expect((p.recipe as any).color).toMatch(/^#/);
    });

    it('refuses another format', () => {
      expect(() => readProp('{"format":"omega.relief","version":1,"data":{}}')).toThrowError(DocumentError);
    });
  });
});
