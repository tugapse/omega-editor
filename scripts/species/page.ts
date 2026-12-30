/** The page `species-images.mjs` takes its pictures in. */
import { PropBake } from '@editor/props/bake/prop-bake';
import { PropPreviewRenderer } from '@editor/props/creator/preview/prop-preview-renderer';
import { GRASS_STARTS } from '@editor/props/generators/grass/grass-kinds';
import { ROCK_STARTS } from '@editor/props/generators/rock/rock-kinds';
import { PropGenerators } from '@editor/props/generators/prop-generators';
import { TREE_PRESETS } from '@editor/props/generators/tree/tree-presets';
import { PropPrefab } from '@editor/props/prefab/prop-prefab';
import { PropDefaults } from '@editor/props/prop-defaults';
import { PropDocument } from '@editor/props/prop-types';

/** Drawn this many times larger, for smooth edges. */
const LARGER = 4;

const pixels = (t: { pixels: ArrayLike<number>; width: number; height: number }) => new ImageData(new Uint8ClampedArray(t.pixels), t.width, t.height);

/** The part of a picture that has something in it. */
function filled(canvas: HTMLCanvasElement): [number, number, number, number] {
  const { width: w, height: h } = canvas, { data } = canvas.getContext('2d')!.getImageData(0, 0, w, h);
  let left = w, top = h, right = 0, bottom = 0;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 8) continue;
    const x = (i >> 2) % w, y = Math.floor((i >> 2) / w);
    left = Math.min(left, x); right = Math.max(right, x + 1); top = Math.min(top, y); bottom = Math.max(bottom, y + 1);
  }
  return [left, top, right - left, bottom - top];
}

/** What each picture is of: a tree of a species, a bit of field of a kind of grass, or a rock or a few stones. */
const DOCS: Record<string, () => PropDocument> = Object.fromEntries([
  ...TREE_PRESETS.map(({ id, recipe }) => [id, () => ({ ...PropDefaults.create('tree'), recipe, variants: 1 })]),
  ...GRASS_STARTS.map(({ id, recipe }) => [`grass-${id}`, () => ({ ...PropDefaults.create('grass'), recipe, variants: 1 })]),
  ...ROCK_STARTS.map(({ id, category, recipe }) => [`rock-${id}`, () => ({ ...PropDefaults.create(category), recipe, variants: 1 })]),
]);

/** A square picture on nothing, in a data URL. */
function picture(id: string, size: number): string {
  const doc = DOCS[id](), generator = PropGenerators.get(doc.generator), recipe = doc.recipe as never, geometry = PropBake.geometry(doc), isGrass = doc.category === 'grass', isRock = doc.generator === 'rock', request = { variants: 1, size: 512 };
  const large = size * LARGER, view = document.createElement('canvas');
  view.style.cssText = `width:${large}px;height:${large}px`;
  document.body.append(view);
  const renderer = new PropPreviewRenderer(view);
  renderer.outdoors = false;
  renderer.metres = PropPrefab.metres({ category: doc.category, footprint: geometry.footprint, metres: generator.metres?.(recipe) });
  const tall = geometry.footprint.height * renderer.metres;
  // Close together: a clump of it.
  if (isGrass) renderer.field = { reach: 0.12 + tall * 0.4, density: 40 + 14 / tall };
  renderer.setMesh(geometry.meshes[0].mesh, true);
  renderer.setTexture(pixels(generator.texture(recipe, doc.seed, new Map(), request)), true);
  renderer.setNormal(generator.relief ? pixels(generator.relief(recipe, doc.seed, request)) : null, true);
  renderer.alphaCutoff = generator.alphaCutoff?.(recipe) ?? 0;
  renderer.draw(isGrass ? { yaw: 0.6, pitch: 0.3, distance: 3.2 } : isRock ? { yaw: 0.6, pitch: doc.category === 'stone' ? 0.6 : 0.16, distance: 2.6 } : { yaw: 0.6, pitch: 0.08, distance: 2.1 });
  const drawn = Object.assign(document.createElement('canvas'), { width: large, height: large });
  drawn.getContext('2d')!.drawImage(view, 0, 0);
  renderer.destroy();
  view.remove();
  const [x, y, w, h] = filled(drawn), scale = Math.min(size / w, size / h);
  const out = Object.assign(document.createElement('canvas'), { width: size, height: size }), ctx = out.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  // They all stand on the bottom edge.
  ctx.drawImage(drawn, x, y, w, h, (size - w * scale) / 2, size - h * scale, w * scale, h * scale);
  return out.toDataURL('image/webp', 0.85);
}

Object.assign(window, { species: Object.keys(DOCS), picture });
