/** The page `species-images.mjs` takes its pictures in. */
import { PropBake } from '@editor/props/bake/prop-bake';
import { PropPreviewRenderer } from '@editor/props/creator/preview/prop-preview-renderer';
import { TREE_PRESETS } from '@editor/props/generators/tree/tree-presets';
import { PropDefaults } from '@editor/props/prop-defaults';
import { PropDocument } from '@editor/props/prop-types';
import { TreeTexture } from '@editor/props/textures/tree-texture';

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

/** A species as a square picture on nothing, in a data URL. */
function picture(id: string, size: number): string {
  const { recipe } = TREE_PRESETS.find((p) => p.id === id)!;
  const doc = { ...PropDefaults.create('tree'), recipe, seed: 1, variants: 1 } as PropDocument;
  const large = size * LARGER, view = document.createElement('canvas');
  view.style.cssText = `width:${large}px;height:${large}px`;
  document.body.append(view);
  const renderer = new PropPreviewRenderer(view);
  renderer.outdoors = false;
  renderer.setMesh(PropBake.geometry(doc).meshes[0].mesh, true);
  renderer.setTexture(pixels(TreeTexture.draw(recipe, doc.seed)), true);
  renderer.setNormal(pixels(TreeTexture.relief(recipe.barkKind, doc.seed)), true);
  renderer.alphaCutoff = recipe.nodes.some((n) => n.kind === 'leaf') ? 0.5 : 0;
  renderer.draw({ yaw: 0.6, pitch: 0.08, distance: 2.1 });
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

Object.assign(window, { species: TREE_PRESETS.map((p) => p.id), picture });
