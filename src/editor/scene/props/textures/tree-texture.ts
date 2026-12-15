/**
 * The generated tree atlas: bark on the left half (streaks running up the
 * trunk), leaves on the right. For clumps the leaf half is leafy noise; for
 * cards it is a cluster of leaves on transparent ground, cut out by alpha. Pure.
 */
import { TreeRecipe } from '../prop-types';
import { hash2, parseHex, TexturePixels, tileFbm, tileNoise } from './texture-noise';

export const TREE_TILE = 256;

/**
 * The atlas of a tree recipe.
 * @param recipe The recipe (colours, leaf shape).
 * @param seed The prop's seed.
 * @param size Side of one tile.
 */
export function treeTexture(recipe: TreeRecipe, seed: number, size = TREE_TILE): TexturePixels {
  const width = size * 2;
  const pixels = new Uint8ClampedArray(width * size * 4);
  const bark = parseHex(recipe.barkColor), dark = parseHex(recipe.barkDark);
  const leaf = parseHex(recipe.leafColor), leaf2 = parseHex(recipe.leafColor2);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      // Ridges run along v (up the branch): noise stretched along it.
      const ridge = tileFbm(u, v * 0.15, 6, 4, seed);
      const groove = 1 - Math.min(Math.abs(tileNoise(u, v * 0.1, 10, seed + 5) - 0.5) * 7, 1);
      const t = Math.min(Math.max(0.2 + ridge * 0.9 - groove * 0.45, 0), 1);
      put(pixels, (y * width + x) * 4, mix(dark, bark, t), 255);
    }
  }
  if (recipe.leafShape === 'cards') {
    // The transparent ground keeps the leaves' colour, so filtering at their edges does not darken them.
    const ground = mix(leaf, leaf2, 0.5);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) put(pixels, (y * width + x + size) * 4, ground, 0);
    drawLeafCluster(pixels, width, size, leaf, leaf2, seed);
  } else {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size, v = y / size;
        const t = tileFbm(u, v, 5, 4, seed + 11);
        const speck = tileNoise(u, v, 48, seed + 13);
        const shade = 0.72 + 0.28 * speck;
        const c = mix(leaf, leaf2, Math.min(Math.max((t - 0.35) * 2.2, 0), 1)).map((ch) => ch * shade);
        put(pixels, (y * width + x + size) * 4, c, 255);
      }
    }
  }
  return { width, height: size, pixels };
}

/** Leaves (pointed ellipses) scattered round a twig on transparent ground. */
function drawLeafCluster(px: Uint8ClampedArray, width: number, size: number, a: number[], b: number[], seed: number): void {
  const count = 34;
  for (let i = 0; i < count; i++) {
    const r1 = hash2(i, 1, seed), r2 = hash2(i, 2, seed), r3 = hash2(i, 3, seed), r4 = hash2(i, 4, seed);
    // Along a stem up the middle, fanning out.
    const along = 0.12 + 0.8 * r1;
    const cx = 0.5 + (r2 - 0.5) * 0.75 * Math.sin(along * Math.PI);
    const cy = 1 - along;
    const len = 0.11 + 0.07 * r3;
    const wid = len * 0.42;
    const ang = (r2 - 0.5) * 1.6 + (cx - 0.5) * 1.5;
    const colour = mix(a, b, r4).map((c) => c * (0.8 + 0.25 * hash2(i, 5, seed)));
    const reach = Math.ceil(len * size);
    const px0 = Math.round(cx * size), py0 = Math.round(cy * size);
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        const x = px0 + dx, y = py0 + dy;
        if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
        // Into the leaf's own frame: along its length (l) and across (w).
        const l = (dx * Math.cos(ang) + dy * Math.sin(ang)) / size;
        const w = (-dx * Math.sin(ang) + dy * Math.cos(ang)) / size;
        const k = l / len;
        if (Math.abs(k) > 1) continue;
        const half = wid * Math.sqrt(1 - k * k) * (1 - 0.35 * Math.max(k, 0));
        if (Math.abs(w) > half) continue;
        const vein = Math.abs(w) < half * 0.12 ? 0.85 : 1;
        put(px, (y * width + x + size) * 4, colour.map((c) => c * vein * (0.9 + 0.1 * (1 - Math.abs(w) / half))), 255);
      }
    }
  }
}

const mix = (a: number[], b: number[], t: number): number[] => [0, 1, 2].map((c) => a[c] + (b[c] - a[c]) * t);

function put(px: Uint8ClampedArray, i: number, rgb: number[], alpha: number): void {
  px[i] = rgb[0];
  px[i + 1] = rgb[1];
  px[i + 2] = rgb[2];
  px[i + 3] = alpha;
}
