import { quat, vec2, vec3 } from 'gl-matrix';
import type { ModelData } from 'omega-game-engine';
import { RawMesh } from 'src/editor/props/bake/mesh-bake';
import { VERTEX_FLOATS } from 'src/editor/props/format/prop-vertices';
import { ModelGenerator } from 'src/editor/props/generators/model-generator';
import { PropGenerators } from 'src/editor/props/generators/prop-generators';
import { ModelRecipe } from 'src/editor/props/prop-types';
import { TexturePixels } from 'src/editor/props/textures/texture-noise';
import { ModelSource, ModelReader } from 'src/editor/props/models/model-reader';
import { PropDefaults } from 'src/editor/props/prop-defaults';
import { PropDocumentFile } from 'src/editor/props/prop-document-file';
import { PropBake } from 'src/editor/props/bake/prop-bake';
import { ModelAtlas } from 'src/editor/props/models/model-atlas';
import { MeshSimplifier } from 'src/editor/props/models/mesh-simplifier';
import { PixelResizer } from 'src/editor/props/textures/pixel-resizer';

/** A unit quad facing +z, as a parser gives it. */
function quadMesh(): any {
  return {
    vertices: [vec3.fromValues(0, 0, 0), vec3.fromValues(1, 0, 0), vec3.fromValues(1, 1, 0), vec3.fromValues(0, 1, 0)],
    normals: [0, 1, 2, 3].map(() => vec3.fromValues(0, 0, 1)),
    uvs: [vec2.fromValues(0, 0), vec2.fromValues(1, 0), vec2.fromValues(1, 1), vec2.fromValues(0, 1)],
    indices: [0, 1, 2, 0, 2, 3],
  };
}

function modelData(nodes: Partial<ModelData['nodes'][number]>[], materials = 1): ModelData {
  return {
    nodes: nodes.map((n) => ({ name: 'n', parent: -1, translation: vec3.create(), rotation: quat.create(), scale: vec3.fromValues(1, 1, 1), ...n })),
    meshes: [quadMesh()],
    skins: [],
    clips: [],
    materials: Array.from({ length: materials }, (_, i) => ({ name: `m${i}`, color: [1, 0, 0, 1] as [number, number, number, number] })),
    images: [],
    unitScale: 1,
  };
}

/** A grid of w × h quads on the ground: many triangles to simplify. */
function grid(w: number, h: number): RawMesh {
  const m: RawMesh = { positions: [], normals: [], uvs: [], indices: [] };
  for (let z = 0; z <= h; z++) {
    for (let x = 0; x <= w; x++) {
      m.positions.push(x / w, Math.sin(x) * 0.01, z / h);
      m.normals.push(0, 1, 0);
      m.uvs.push(x / w, z / h);
    }
  }
  for (let z = 0; z < h; z++) {
    for (let x = 0; x < w; x++) {
      const a = z * (w + 1) + x;
      m.indices.push(a, a + w + 1, a + 1, a + 1, a + w + 1, a + w + 2);
    }
  }
  return m;
}

const pixels = (w: number, h: number, value = 255): TexturePixels => ({ width: w, height: h, pixels: new Uint8ClampedArray(w * h * 4).fill(value) });

function source(ref: string, mesh: RawMesh, images: (TexturePixels | undefined)[] = [undefined]): ModelSource {
  return {
    ref,
    parts: images.map((_, material) => ({ material, mesh })),
    materials: images.map((image) => ({ color: [0, 1, 0, 1], image })),
    missingImages: [],
  };
}

describe('props from models', () => {
  describe('reading a model', () => {
    it('places meshes by their nodes, in metres', () => {
      const data = modelData([{ name: 'root', translation: vec3.fromValues(10, 0, 0) }, { parent: 0, mesh: 0, material: 0, scale: vec3.fromValues(2, 2, 2) }]);
      data.unitScale = 0.01;
      const { parts, materialCount } = ModelReader.parts(data);
      expect(materialCount).toBe(1);
      expect(parts.length).toBe(1);
      // Vertex (1, 1, 0) scaled by 2, moved 10 along x, in centimetres.
      expect(parts[0].mesh.positions.slice(6, 9).map((v) => +v.toFixed(4))).toEqual([0.12, 0.02, 0]);
      expect(parts[0].mesh.indices).toEqual([0, 1, 2, 0, 2, 3]);
    });

    it('merges meshes of one material and keeps mirrored ones facing out', () => {
      const data = modelData([{ mesh: 0, material: 0 }, { mesh: 0, material: 0, scale: vec3.fromValues(-1, 1, 1) }]);
      const [part] = ModelReader.parts(data).parts;
      expect(part.mesh.positions.length / 3).toBe(8);
      expect(part.mesh.indices.slice(6)).toEqual([4, 6, 5, 4, 7, 6]);
    });

    it('gives meshes without a material one of their own', () => {
      const data = modelData([{ mesh: 0 }], 1);
      const { parts, materialCount } = ModelReader.parts(data);
      expect(parts[0].material).toBe(1);
      expect(materialCount).toBe(2);
      expect(ModelReader.materials(data, new Map(), materialCount).length).toBe(2);
    });
  });

  describe('atlas', () => {
    it('keeps a single textured material as it is', () => {
      const image = pixels(64, 32);
      const layout = ModelAtlas.layout([source('a', grid(1, 1), [image])]);
      expect(layout.single).toBeTrue();
      expect(ModelAtlas.uv(layout, undefined, 3, -1)).toEqual([3, -1]);
      expect(ModelAtlas.pixels(layout, [source('a', grid(1, 1), [image])])).toBe(image);
    });

    it('packs materials of every model into cells and moves uvs inside them', () => {
      const models = [source('a', grid(1, 1), [pixels(64, 64), undefined]), source('b', grid(1, 1), [pixels(128, 128)])];
      const layout = ModelAtlas.layout(models);
      expect(layout.single).toBeFalse();
      expect(layout.cells.size).toBe(3);
      expect(layout.width).toBe(256);
      const cell = layout.cells.get(ModelAtlas.cellKey(1, 0))!;
      const [u0, v0] = ModelAtlas.uv(layout, cell, 0, 0);
      const [u1, v1] = ModelAtlas.uv(layout, cell, 2, 1);
      expect(u0).toBeGreaterThan(cell.x / layout.width);
      expect(u1).toBeLessThan((cell.x + cell.size) / layout.width);
      expect(v1).toBeGreaterThan(v0);
      const atlas = ModelAtlas.pixels(layout, models);
      expect(atlas.pixels.length).toBe(layout.width * layout.height * 4);
      // The plain-colour cell is green.
      const c = layout.cells.get(ModelAtlas.cellKey(0, 1))!;
      const o = ((c.y + 4) * layout.width + c.x + 4) * 4;
      expect(Array.from(atlas.pixels.subarray(o, o + 4))).toEqual([0, 255, 0, 255]);
    });

    it('says when repeating uvs get clamped', () => {
      const tiled = grid(1, 1);
      tiled.uvs = tiled.uvs.map((u) => u * 4);
      const models = [source('a', tiled, [pixels(8, 8), pixels(8, 8)])];
      expect(ModelAtlas.clampsUvs(ModelAtlas.layout(models), models[0])).toBeTrue();
      expect(ModelAtlas.clampsUvs(ModelAtlas.layout([source('a', tiled, [pixels(8, 8)])]), models[0])).toBeFalse();
    });

    it('resizes pixels', () => {
      const out = PixelResizer.fit(pixels(4, 4, 100), 2, 8);
      expect([out.width, out.height]).toEqual([2, 8]);
      expect(out.pixels[0]).toBe(100);
    });
  });

  describe('simplify', () => {
    it('meets the triangle budget and keeps the shape', () => {
      const m = grid(40, 40);
      const out = MeshSimplifier.simplify(m, 400);
      expect(out.indices.length / 3).toBeLessThanOrEqual(400);
      expect(out.indices.length / 3).toBeGreaterThan(50);
      const xs = out.positions.filter((_, i) => i % 3 === 0);
      expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(0.9);
    });

    it('leaves a mesh within the budget alone', () => {
      const m = grid(2, 2);
      expect(MeshSimplifier.simplify(m, 100)).toBe(m);
    });
  });

  describe('model generator', () => {
    const recipe = (models: string[]): ModelRecipe => ({ models, reduction: 0.3, doubleSided: true });

    function treeDoc(models: string[]) {
      const doc = PropDefaults.create('tree');
      return { ...doc, generator: 'model' as const, recipe: recipe(models), lod: { levels: 2, distances: [50] } };
    }

    it('is offered to every category', () => {
      for (const c of ['tree', 'grass', 'stone', 'rock'] as const) expect(PropGenerators.for(c)).toContain('model');
    });

    it('makes one variant per model, scaled together, standing on the ground', () => {
      const tall = grid(20, 20);
      // Stand the grid up: 1 wide, 3 tall, starting below zero.
      for (let i = 0; i < tall.positions.length; i += 3) {
        [tall.positions[i + 1], tall.positions[i + 2]] = [tall.positions[i + 2] * 3 - 5, tall.positions[i + 1]];
      }
      const small = grid(4, 4);
      for (let i = 0; i < small.positions.length; i++) small.positions[i] *= 0.5;
      const sources = new Map([['asset://a', source('asset://a', tall)], ['asset://b', source('asset://b', small)]]);
      const doc = treeDoc(['asset://a', 'asset://b']);
      expect(PropBake.variantCount(doc)).toBe(2);
      const g = PropBake.geometry(doc, true, sources);
      expect(g.meshes.length).toBe(4);
      expect(g.footprint.height).toBeCloseTo(3, 2);
      const lod0 = g.meshes.find((m) => m.variant === 0 && m.lod === 0)!.mesh;
      let minY = Infinity;
      for (let o = 0; o < lod0.vertices.length; o += VERTEX_FLOATS) minY = Math.min(minY, lod0.vertices[o + 1]);
      expect(minY).toBeCloseTo(0, 4);
      const levels = PropBake.stats(g).levels;
      expect(levels[1].triangles).toBeLessThan(levels[0].triangles);
      expect(PropBake.binInput(doc, g).doubleSided).toBeTrue();
    });

    it('bakes nothing for models not loaded yet', () => {
      const g = PropBake.geometry(treeDoc(['asset://missing']), true, new Map());
      expect(g.meshes.every((m) => m.mesh.indices.length === 0)).toBeTrue();
      expect(new ModelGenerator().texture(recipe(['asset://missing']), 1, new Map()).width).toBeGreaterThan(0);
    });

    it('reads model recipes from documents', () => {
      const p = PropDocumentFile.from({ category: 'tree', generator: 'model', recipe: { models: ['asset://a', 3, ''], reduction: 5, doubleSided: true } });
      expect(p.generator).toBe('model');
      expect(p.recipe).toEqual({ models: ['asset://a'], reduction: 0.8, doubleSided: true });
      // A generator the category cannot use falls back to its own.
      expect(PropDocumentFile.from({ category: 'tree', generator: 'grass' }).generator).toBe('tree');
    });
  });
});
