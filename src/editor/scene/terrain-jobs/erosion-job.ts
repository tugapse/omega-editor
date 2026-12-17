// The erosion by rules as a frame job: the engine's erodeByRules (over every
// chunk) split into small steps, with the relief mask as one more weight.
// 1. the heights of every chunk read once into a box;
// 2. the rules' weight at every vertex (times the mask), and the old heights;
// 3. water drops over the chunks with some weight, a batch at a time, on the box;
// 4. earth sliding over the box, a few rows at a time;
// 5. the box blended into the chunks with some weight, by the weights.
import {
  DEFAULT_EROSION_RULES, ErosionGround, ErosionRules, MAX_TERRAIN_LAYERS, seededRandom, TerrainChunkData,
} from 'omega-game-engine';
import { maskAtVertex, ReliefMask } from '../relief-mask';
import { FrameJob, JobSteps } from './frame-job';
import { HeightBox } from './height-box';
import { runDrops } from './hydraulic';
import { StaleNeighbours } from './stale-neighbours';

/** Water drops run between two yields. */
const DROPS_A_STEP = 250;
/** Vertices of earth sliding worked between two yields. */
const SLIDE_A_STEP = 60000;
/** Rows of rule weights worked out between two yields. */
const WEIGHT_ROWS_A_STEP = 8;

/** How the progress is shared between the stages. */
const SHARE = { weights: 0.2, drops: 0.55, slide: 0.2, blend: 0.05 };

/**
 * Erodes every chunk by the rules, weighted by a mask too.
 * @param ground The terrain (its grid, layers and biomes).
 * @param rules The erosion rules.
 * @param mask Where it acts as well; null for wherever the rules say.
 * @returns The job's steps.
 */
export function* erosionSteps(ground: ErosionGround, rules: Partial<ErosionRules>, mask: ReliefMask | null): JobSteps {
  const r = { ...DEFAULT_EROSION_RULES, ...rules };
  const grid = ground.grid;
  const chunks = grid.all();
  if (!chunks.length || (r.drops <= 0 && r.thermal <= 0)) return;
  const n = grid.settings.resolution, n1 = n + 1, size = grid.settings.size, spacing = size / n;

  // 1. Every chunk's heights, once.
  const box = HeightBox.read(
    grid,
    Math.min(...chunks.map((c) => c.cx * n)), Math.min(...chunks.map((c) => c.cz * n)),
    Math.max(...chunks.map((c) => (c.cx + 1) * n)), Math.max(...chunks.map((c) => (c.cz + 1) * n)),
  );
  yield 0;

  // 2. The weights and the old heights.
  const scratch = { layers: new Float32Array(MAX_TERRAIN_LAYERS), biomes: new Float32Array(4) };
  const before = new Map<TerrainChunkData, { heights: Float32Array; weights: Float32Array }>();
  const active: TerrainChunkData[] = [];
  for (let q = 0; q < chunks.length; q++) {
    const c = chunks[q];
    const weights = new Float32Array(n1 * n1);
    let any = false;
    for (let j = 0; j <= n; j++) {
      for (let i = 0; i <= n; i++) {
        const k = j * n1 + i;
        const m = mask ? maskAtVertex(mask, c.cx, c.cz, k) : 1;
        const w = m > 0 ? boxRuleWeight(box, ground, r, c.cx * n + i, c.cz * n + j, spacing, scratch) * m : 0;
        weights[k] = w;
        any ||= w > 0;
      }
      if (j % WEIGHT_ROWS_A_STEP === WEIGHT_ROWS_A_STEP - 1) yield SHARE.weights * (q + j / n1) / chunks.length;
    }
    before.set(c, { heights: c.heights.slice(), weights });
    if (any) active.push(c);
  }
  if (!active.length) return;

  // Drops run up to 1.5 × 0.72 of a chunk from its middle.
  const reach = 1.5 * 0.72 * n;
  let base = SHARE.weights;

  // 3. Water drops, over the chunks with some weight (as the engine's erodeByRules: a brush covering each chunk).
  if (r.drops > 0) {
    const perChunk = Math.round(r.drops * size * size);
    for (let q = 0; q < active.length; q++) {
      const c = active[q];
      const random = seededRandom((r.seed * 2654435761) ^ (c.cx * 374761393) ^ (c.cz * 668265263));
      const area = { cx: c.cx * n + n / 2, cz: c.cz * n + n / 2, radius: 0.72 * n, reach, hardness: 1, strength: r.strength };
      for (let done = 0; done < perChunk; done += DROPS_A_STEP) {
        runDrops(box, area, Math.min(DROPS_A_STEP, perChunk - done), random, spacing);
        yield base + SHARE.drops * (q + Math.min(done + DROPS_A_STEP, perChunk) / Math.max(perChunk, 1)) / active.length;
      }
    }
  }
  base += SHARE.drops;

  // 4. Earth sliding, around the chunks with some weight (as far as the drops ran).
  const rounds = Math.round(r.thermal);
  if (rounds > 0) {
    const pad = Math.ceil(reach - n / 2) + 2;
    const region = {
      i0: Math.max(Math.min(...active.map((c) => c.cx * n)) - pad - box.gi0, 0),
      j0: Math.max(Math.min(...active.map((c) => c.cz * n)) - pad - box.gj0, 0),
      i1: Math.min(Math.max(...active.map((c) => (c.cx + 1) * n)) + pad - box.gi0, box.W - 1),
      j1: Math.min(Math.max(...active.map((c) => (c.cz + 1) * n)) + pad - box.gj0, box.H - 1),
    };
    for (const f of thermalSteps(box, rounds, r.talus, spacing, region)) yield base + SHARE.slide * f;
  }
  base += SHARE.slide;

  // 5. Blended into the chunks with some weight, one a step (their meshes are rebuilt a few a frame):
  // a shared vertex has the same weight in every copy, so the copies stay equal, and the chunks with
  // none keep their heights.
  const rebuild = new StaleNeighbours(grid, active);
  for (let q = 0; q < active.length; q++) {
    const c = active[q], b = before.get(c)!;
    const row0 = c.cz * n - box.gj0, col0 = c.cx * n - box.gi0;
    for (let j = 0; j <= n; j++) {
      const src = (row0 + j) * box.W + col0;
      for (let i = 0; i <= n; i++) {
        const k = j * n1 + i, w = b.weights[k];
        if (w > 0) c.heights[k] = b.heights[k] + (box.heights[src + i] - b.heights[k]) * w;
      }
    }
    rebuild.done(c);
    yield FrameJob.pauseAt(base + SHARE.blend * (q + 1) / active.length);
  }
  // The neighbours' normals along the borders read these heights (one a frame).
  for (const f of rebuild.flush()) yield FrameJob.pauseAt(1 - 1e-3 * (1 - f));
}

const smoothstep = (a: number, b: number, x: number): number => {
  if (b <= a) return x < a ? 0 : 1;
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};
const band = (v: number, lo: number, hi: number, fade: number): number =>
  smoothstep(lo - fade, lo + fade, v) * (1 - smoothstep(hi - fade, hi + fade, v));

/**
 * The rules' weight at a vertex (the engine's ruleWeight), its height and
 * slope read from a height box; the terrain is asked only for its layers and
 * biomes, and only when the rules name some.
 * @param box The heights.
 * @param ground The terrain.
 * @param r The rules.
 * @param gi Global vertex column.
 * @param gj Global vertex row.
 * @param spacing Metres between vertices.
 * @param scratch Reused arrays.
 * @returns The weight (0 to 1).
 */
export function boxRuleWeight(
  box: HeightBox, ground: ErosionGround, r: ErosionRules, gi: number, gj: number, spacing: number,
  scratch: { layers: Float32Array; biomes: Float32Array },
): number {
  const { heights: hs, has, W, H } = box;
  const i = gi - box.gi0, j = gj - box.gj0, k = j * W + i;
  if (i < 0 || j < 0 || i >= W || j >= H || !has[k]) return 0;
  const h = hs[k];
  const at = (ii: number, jj: number): number => (ii < 0 || jj < 0 || ii >= W || jj >= H || !has[jj * W + ii] ? h : hs[jj * W + ii]);
  // The vertex normal (l − r, 2s, d − u), as the grid's.
  const nx = at(i - 1, j) - at(i + 1, j), ny = 2 * spacing, nz = at(i, j - 1) - at(i, j + 1);
  const slope = Math.acos(Math.min(ny / Math.hypot(nx, ny, nz), 1)) * 180 / Math.PI;
  let w = band(slope, r.slope[0], r.slope[1], r.fade) * band(h, r.heights[0], r.heights[1], r.fade);
  if (w <= 0) return 0;
  const x = gi * spacing, z = gj * spacing;
  if (r.layers.length && ground.layerWeightsAt) {
    ground.layerWeightsAt(x, z, scratch.layers);
    let f = 0;
    for (const l of r.layers) f += scratch.layers[l] ?? 0;
    w *= Math.min(f, 1);
  }
  if (w > 0 && r.biomes.length && ground.biomeWeightsAt) {
    const b = ground.biomeWeightsAt(x, z, scratch.biomes);
    if (b) {
      let f = 0;
      for (const q of r.biomes) f += b[q] ?? 0;
      w *= Math.min(f, 1);
    }
  }
  return w;
}

/**
 * Earth sliding (the engine's thermalErosion) on a height box, a few rows at
 * a time: in each round a vertex steeper than the talus to its lowest
 * neighbour gives it half the excess.
 * @param box The heights (changed in place).
 * @param rounds Rounds of sliding.
 * @param talus The steepest slope earth stays on (degrees).
 * @param spacing Metres between vertices.
 * @param region The part of the box it works on (box columns and rows, inclusive); all of it by default.
 * @returns Steps yielding how far it got (0 to 1).
 */
export function* thermalSteps(
  box: HeightBox, rounds: number, talus: number, spacing: number,
  region = { i0: 0, j0: 0, i1: box.W - 1, j1: box.H - 1 },
): Generator<number, void, void> {
  if (rounds <= 0) return;
  const { heights: hs, has, W, H } = box;
  const max = Math.tan(Math.min(Math.max(talus, 1), 89) * Math.PI / 180) * spacing;
  const RW = region.i1 - region.i0 + 1, RH = region.j1 - region.j0 + 1;
  const rowsAStep = Math.max(1, Math.floor(SLIDE_A_STEP / RW));
  for (let r = 0; r < rounds; r++) {
    // Alternate the sweep's direction, so earth does not drift one way.
    const flip = r % 2 === 1;
    for (let jj = 0; jj < RH; jj++) {
      const j = region.j0 + (flip ? RH - 1 - jj : jj);
      for (let ii = 0; ii < RW; ii++) {
        const i = region.i0 + (flip ? RW - 1 - ii : ii), k = j * W + i;
        if (!has[k]) continue;
        let low = -1, drop = max;
        if (i + 1 < W && has[k + 1] && hs[k] - hs[k + 1] > drop) { drop = hs[k] - hs[k + 1]; low = k + 1; }
        if (i > 0 && has[k - 1] && hs[k] - hs[k - 1] > drop) { drop = hs[k] - hs[k - 1]; low = k - 1; }
        if (j + 1 < H && has[k + W] && hs[k] - hs[k + W] > drop) { drop = hs[k] - hs[k + W]; low = k + W; }
        if (j > 0 && has[k - W] && hs[k] - hs[k - W] > drop) { drop = hs[k] - hs[k - W]; low = k - W; }
        if (low < 0) continue;
        const move = (drop - max) * 0.5;
        hs[k] -= move; hs[low] += move;
      }
      if (jj % rowsAStep === rowsAStep - 1) yield (r + (jj + 1) / RH) / rounds;
    }
  }
}
