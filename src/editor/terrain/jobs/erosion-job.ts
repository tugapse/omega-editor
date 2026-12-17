// The erosion by rules as a frame job: the engine's RuledErosion.erode (over every
// chunk) split into small steps, with the relief mask as one more weight.
// 1. the heights of every chunk read once into a box;
// 2. the rules' weight at every vertex (times the mask), and the old heights;
// 3. water drops over the chunks with some weight, a batch at a time, on the box;
// 4. earth sliding over the box, a few rows at a time;
// 5. the box blended into the chunks with some weight, by the weights.
import {
  DEFAULT_EROSION_RULES,
  ErosionGround,
  ErosionRules,
  MAX_TERRAIN_LAYERS,
  TerrainChunkData,
  SeededRandom,
} from 'omega-game-engine';
import { ReliefMask } from '../relief/relief-mask';
import { FrameJob, JobSteps } from './frame-job';
import { HeightBox } from './height-box';
import { StaleNeighbours } from './stale-neighbours';
import { WaterDrops } from './water-drops';
import { RuleWeights } from './rule-weights';
import { EarthSliding } from './earth-sliding';

/** Water drops run between two yields. */
const DROPS_A_STEP = 250;
/** Rows of rule weights worked out between two yields. */
const WEIGHT_ROWS_A_STEP = 8;

/** How the progress is shared between the stages. */
const SHARE = { weights: 0.2, drops: 0.55, slide: 0.2, blend: 0.05 };

/** Erodes every chunk by the rules, weighted by a mask too. */
export class ErosionJob {
  constructor(
    private readonly ground: ErosionGround,
    private readonly rules: Partial<ErosionRules>,
    private readonly mask: ReliefMask | null,
  ) {}

  /**
   * Erodes every chunk by the rules, weighted by a mask too.
   * @returns The job's steps.
   */
  *steps(): JobSteps {
    const { ground, rules, mask } = this;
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
          const m = mask ? mask.atVertex(c.cx, c.cz, k) : 1;
          const w = m > 0 ? RuleWeights.at(box, ground, r, c.cx * n + i, c.cz * n + j, spacing, scratch) * m : 0;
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

    // 3. Water drops, over the chunks with some weight (as the engine's RuledErosion.erode: a brush covering each chunk).
    if (r.drops > 0) {
      const perChunk = Math.round(r.drops * size * size);
      for (let q = 0; q < active.length; q++) {
        const c = active[q];
        const random = SeededRandom.create((r.seed * 2654435761) ^ (c.cx * 374761393) ^ (c.cz * 668265263));
        const area = { cx: c.cx * n + n / 2, cz: c.cz * n + n / 2, radius: 0.72 * n, reach, hardness: 1, strength: r.strength };
        for (let done = 0; done < perChunk; done += DROPS_A_STEP) {
          WaterDrops.run(box, area, Math.min(DROPS_A_STEP, perChunk - done), random, spacing);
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
      for (const f of EarthSliding.steps(box, rounds, r.talus, spacing, region)) yield base + SHARE.slide * f;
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
}

