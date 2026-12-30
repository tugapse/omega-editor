import { VERTEX_FLOATS, VERTEX_LAYOUT } from 'src/editor/props/format/prop-vertices';
import { PropGenerators } from 'src/editor/props/generators/prop-generators';
import { ModelSource } from 'src/editor/props/models/model-reader';
import { DEFAULT_MODEL_RECIPE, PropDocument, TreeRecipe } from 'src/editor/props/prop-types';
import { TexturePart, TextureParts } from 'src/editor/props/textures/texture-parts';
import { TexturePixels } from 'src/editor/props/textures/texture-noise';
import { PropDefaults } from 'src/editor/props/prop-defaults';
import { PropDocumentFile } from 'src/editor/props/prop-document-file';
import { PropBake } from 'src/editor/props/bake/prop-bake';
import { PropBinReader } from 'src/editor/props/format/prop-bin-reader';
import { PropBinWriter } from 'src/editor/props/format/prop-bin-writer';
import { TextureComposer } from 'src/editor/props/textures/texture-composer';

/** An image whose top half is one colour and bottom half another. */
function halves(size: number, top: number[], bottom: number[]): TexturePixels {
  const pixels = new Uint8ClampedArray(size * size * 4);
  for (let i = 0; i < size * size; i++) pixels.set(i < (size * size) / 2 ? top : bottom, i * 4);
  return { width: size, height: size, pixels };
}
const at = (t: TexturePixels, u: number, v: number): number[] => {
  const i = (Math.floor(v * t.height) * t.width + Math.floor(u * t.width)) * 4;
  return [...t.pixels.slice(i, i + 4)];
};
const RED = [255, 0, 0, 255], BLUE = [0, 0, 255, 255], CLEAR = [0, 0, 0, 0];
const part = (doc: PropDocument): TexturePart[] => PropGenerators.get(doc.generator).parts(doc.recipe as never, new Map());
const generated = (doc: PropDocument) => () => PropGenerators.get(doc.generator).texture(doc.recipe as never, doc.seed, new Map(), PropBake.textureRequest(doc));

describe('prop textures from images', () => {
  it('keeps the generated texture where no image is given', () => {
    const doc = PropDefaults.create('tree');
    const base = generated(doc)();
    const made = TextureComposer.compose(() => base, part(doc), doc.material, new Map());
    expect(made.albedo).toBe(base);
    expect(made.normal).toBeNull();
    expect(made.cutout).toBeFalse();
  });

  it('puts the bark image on the bark only, upright, going on round its gutters', () => {
    const doc = PropDefaults.create('tree');
    doc.material.parts = { bark: { albedo: 'asset://b', strength: 1, flipGreen: false } };
    const made = TextureComposer.compose(generated(doc), part(doc), doc.material, new Map([['asset://b', halves(64, RED, BLUE)]]));
    // v = 0 is the foot: the image's bottom (blue), then its top (red).
    expect(at(made.albedo, 0.2, 0.2)).toEqual(BLUE);
    expect(at(made.albedo, 0.2, 0.7)).toEqual(RED);
    // The gutters show the image's other side.
    const across = { ...halves(64, RED, RED), pixels: Uint8ClampedArray.from({ length: 64 * 64 * 4 }, (_, i) => (((i >> 2) % 64 < 32 ? RED : BLUE)[i % 4])) };
    const round = TextureComposer.compose(generated(doc), part(doc), doc.material, new Map([['asset://b', across]]));
    expect(at(round.albedo, 0.002, 0.5)).toEqual(BLUE);
    expect(at(round.albedo, 0.03, 0.5)).toEqual(RED);
    expect(at(round.albedo, 0.498, 0.5)).toEqual(RED);
    const leaves = generated(doc)();
    expect(at(made.albedo, 0.75, 0.3)).toEqual(at(leaves, 0.75, 0.3));
    expect(made.normal).toBeNull();
  });

  it('makes a normal atlas, flat outside the part, green turned over with the image', () => {
    const doc = PropDefaults.create('tree');
    const up = halves(16, [128, 220, 200, 255], [128, 220, 200, 255]);
    const images = new Map([['asset://n', up]]);
    const bark = { normal: 'asset://n', strength: 1, flipGreen: false };
    const made = TextureComposer.compose(generated(doc), part(doc), { ...doc.material, parts: { bark } }, images);
    expect(made.normal!.width).toBe(made.albedo.width);
    expect(at(made.normal!, 0.2, 0.5)[1]).toBeLessThan(100);
    expect(at(made.normal!, 0.75, 0.5)).toEqual([128, 128, 255, 255]);
    const flipped = TextureComposer.compose(generated(doc), part(doc), { ...doc.material, parts: { bark: { ...bark, flipGreen: true } } }, images);
    expect(at(flipped.normal!, 0.2, 0.5)[1]).toBeGreaterThan(150);
    const none = TextureComposer.compose(generated(doc), part(doc), { ...doc.material, parts: { bark: { ...bark, strength: 0 } } }, images);
    expect(at(none.normal!, 0.2, 0.5)[2]).toBeGreaterThan(250);
  });

  it('has the relief a generator makes, until the part it is of gets an image', () => {
    const doc = PropDefaults.create('tree'), base = generated(doc);
    const relief = halves(32, [200, 128, 200, 255], [200, 128, 200, 255]);
    const made = (parts: PropDocument['material']['parts']) => TextureComposer.compose(base, part(doc), { ...doc.material, parts }, new Map([['asset://b', halves(64, RED, BLUE)], ['asset://n', halves(64, [128, 220, 200, 255], [128, 220, 200, 255])]]), () => relief).normal;
    const image = { strength: 1, flipGreen: false };
    expect(made({})).toBe(relief);
    expect(made({ bark: { ...image, albedo: 'asset://b' } })).toBeNull();
    // Another part's normal map goes over a copy.
    const both = made({ leaves: { ...image, normal: 'asset://n' } })!;
    expect(at(both, 0.2, 0.5)[0]).toBe(200);
    expect(at(both, 0.75, 0.5)[1]).toBeGreaterThan(150);
    expect(at(relief, 0.75, 0.5)[1]).toBe(128);
  });

  it('cuts holes in leaf cards, and shows the generated leaves through them on clumps', () => {
    const doc = PropDefaults.create('tree');
    doc.material.parts = { leaves: { albedo: 'asset://l', strength: 1, flipGreen: false } };
    (doc.recipe as TreeRecipe).leafShape = 'clumps';
    const images = new Map([['asset://l', halves(32, CLEAR, RED)]]);
    const clumps = TextureComposer.compose(generated(doc), part(doc), doc.material, images);
    expect(clumps.cutout).toBeFalse();
    expect(at(clumps.albedo, 0.75, 0.2)[3]).toBe(255);
    const recipe = { ...(doc.recipe as any), leafShape: 'cards' };
    const cards = TextureComposer.compose(generated({ ...doc, recipe }), part({ ...doc, recipe }), doc.material, images);
    expect(cards.cutout).toBeTrue();
    expect(at(cards.albedo, 0.75, 0.2)[3]).toBe(0);
    expect(at(cards.albedo, 0.75, 0.8)).toEqual(RED);
  });

  it('enlarges the atlas for detailed images, up to the chosen size', () => {
    const doc = PropDefaults.create('grass');
    doc.material.parts = { blade: { albedo: 'asset://g', strength: 1, flipGreen: false } };
    const images = new Map([['asset://g', halves(1024, RED, BLUE)]]);
    expect(TextureComposer.compose(generated(doc), part(doc), { ...doc.material, size: 256 }, images).albedo.height).toBe(256);
    expect(TextureComposer.compose(generated(doc), part(doc), { ...doc.material, size: 1024 }, images).albedo.height).toBe(1024);
  });

  it('takes one image for the whole of a rock: its moss is drawn on the skin', () => {
    const doc = PropDefaults.create('rock');
    for (const moss of [0, 0.5]) {
      expect(part({ ...doc, recipe: { ...(doc.recipe as any), moss } }).map((p) => [p.id, p.rect])).toEqual([['stone', [0, 0, 1, 1]]]);
    }
  });

  it('gives a model one part per material, with room in the atlas for its image', () => {
    const triangle = { positions: [0, 0, 0, 1, 0, 0, 0, 1, 0], normals: [0, 0, 1, 0, 0, 1, 0, 0, 1], uvs: [0, 0, 1, 0, 0, 1], indices: [0, 1, 2] };
    const model: ModelSource = {
      ref: 'asset://m', missingImages: [],
      parts: [{ material: 0, mesh: triangle }, { material: 1, mesh: triangle }],
      materials: [{ name: 'Bark', color: [1, 1, 1, 1] }, { color: [0, 1, 0, 1] }],
    };
    const doc = { ...PropDefaults.create('tree'), generator: 'model' as const, recipe: { ...DEFAULT_MODEL_RECIPE, models: ['asset://m'] } } as PropDocument;
    doc.material.parts = { 'asset://m#1': { albedo: 'asset://i', strength: 1, flipGreen: false } };
    const images = new Map([['asset://i', halves(128, RED, BLUE)]]);
    const sources = TextureParts.withGivenImages(new Map([['asset://m', model]]), doc, images);
    const parts = PropGenerators.get('model').parts(doc.recipe as never, sources);
    expect(parts.map((p) => p.label)).toEqual(['Bark', '#2']);
    const made = TextureComposer.compose(() => PropGenerators.get('model').texture(doc.recipe as never, 1, sources, { variants: 1, size: 0 }), parts, doc.material, images);
    const [x0, y0, x1, y1] = parts[1].rect;
    expect(at(made.albedo, (x0 + x1) / 2, y0 + (y1 - y0) * 0.2)).toEqual(RED);
    expect(TextureParts.withGivenImages(new Map([['asset://m', model]]), PropDefaults.create('tree'), images).get('asset://m')).toBe(model);
  });
});

describe('prop documents with images', () => {
  it('round-trip the parts and turn the old single image into the whole part', () => {
    const doc = PropDefaults.create('tree');
    doc.material.parts = { bark: { albedo: 'asset://a', normal: 'asset://b', strength: 0.5, flipGreen: true, repeat: 3 } };
    expect(PropDocumentFile.read(PropDocumentFile.write(doc))).toEqual(doc);
    expect(TextureParts.images(doc)).toEqual(['asset://a', 'asset://b']);
    const old = PropDocumentFile.from({ category: 'stone', material: { albedo: { source: 'png', asset: 'asset://x' } } });
    expect(old.material.parts).toEqual({ all: { albedo: 'asset://x', strength: 1, flipGreen: false } });
    expect(PropDocumentFile.from({ category: 'stone', material: { parts: { stone: { strength: 9 } }, size: 7 } }).material).toEqual({ parts: {}, size: 512 });
  });

  it('bake the normal map beside the albedo', () => {
    const doc = PropDefaults.create('stone');
    const bin = PropBinReader.read(PropBinWriter.write(PropBake.binInput(doc, PropBake.geometry(doc), {
      albedo: { bytes: new Uint8Array([1, 2, 3]), width: 1, height: 1 }, normal: { bytes: new Uint8Array([4, 5]), width: 1, height: 1 }, cutout: true,
    })));
    expect([...bin.texture('albedo')!]).toEqual([1, 2, 3]);
    expect([...bin.texture('normal')!]).toEqual([4, 5]);
    expect(bin.header.alphaCutoff).toBe(0.5);
    expect(PropBinReader.read(PropBinWriter.write(PropBake.binInput(doc, PropBake.geometry(doc)))).texture('normal')).toBeNull();
  });

  it('keeps the bark inside its half of the atlas', () => {
    const m = PropBake.geometry(PropDefaults.create('tree')).meshes[0].mesh;
    const us: number[] = [];
    for (let o = 0; o < m.vertices.length; o += VERTEX_FLOATS) us.push(m.vertices[o + VERTEX_LAYOUT.uv.offset]);
    expect(Math.min(...us)).toBeGreaterThan(0);
    expect(us.some((u) => Math.abs(u - 0.5) < 0.003)).toBeFalse();
  });
});
