import { DEFAULT_EROSION_RULES, TerrainGrid, TerrainRelief, RuledErosion, Heightmaps } from 'omega-game-engine';
import { ReliefMask } from 'src/editor/terrain/relief/relief-mask';
import { HeightBox } from 'src/editor/terrain/jobs/height-box';
import { FrameJob, JobSteps } from 'src/editor/terrain/jobs/frame-job';
import { LayerComposition } from 'src/editor/terrain/relief/layers/layer-composition';
import { } from 'omega-game-engine';
import { StaleNeighbours } from 'src/editor/terrain/jobs/stale-neighbours';
import { ValleyRecipe } from 'src/editor/terrain/relief/layers/valley-recipe';
import { ReliefJob } from 'src/editor/terrain/jobs/relief-job';
import { LayersJob } from 'src/editor/terrain/jobs/layers-job';
import { RuleWeights } from 'src/editor/terrain/jobs/rule-weights';
import { ErosionJob } from 'src/editor/terrain/jobs/erosion-job';

function grid(): TerrainGrid {
  const g = new TerrainGrid({ resolution: 16, size: 32, heightRange: [-64, 192], splatResolution: 16 });
  g.add(0, 0);
  g.add(1, 0);
  return g;
}

/** Runs steps to the end at once. */
function drain(steps: JobSteps | Generator<number, void, void>): number[] {
  const out: number[] = [];
  for (let r = steps.next(); !r.done; r = steps.next()) out.push(FrameJob.progressOf(r.value));
  return out;
}

const relief = { seed: 3, scale: 64, amplitude: 40, base: 0, octaves: 3, persistence: 0.5, ridges: 0.3, sharpness: 1, warp: 0, island: 0 };

describe('terrain-jobs', () => {
  it('runs a job a slice at a time and reports progress', async () => {
    const queue: (() => void)[] = [];
    let clock = 0;
    const seen: number[] = [];
    function* steps(): JobSteps { for (let k = 1; k <= 4; k++) { clock += 6; yield k / 4; } }
    const job = new FrameJob(steps(), { budget: 10, schedule: (f) => queue.push(f), now: () => clock, progress: (f) => seen.push(f) });
    while (queue.length) queue.shift()!();
    expect(await job.done).toBeTrue();
    // Two steps fit each 10 ms slice.
    expect(seen).toEqual([0.5, 1, 1]);
  });

  it('stops a cancelled job', async () => {
    const queue: (() => void)[] = [];
    function* steps(): JobSteps { for (;;) yield 0; }
    const job = new FrameJob(steps(), { budget: 0, schedule: (f) => queue.push(f) });
    queue.shift()!();
    job.cancel();
    while (queue.length) queue.shift()!();
    expect(await job.done).toBeFalse();
  });

  it('ends a slice at a pause', async () => {
    const queue: (() => void)[] = [];
    const seen: number[] = [];
    function* steps(): JobSteps { yield 0.25; yield FrameJob.pauseAt(0.5); yield 0.75; }
    const job = new FrameJob(steps(), { budget: 1000, schedule: (f) => queue.push(f), now: () => 0, progress: (f) => seen.push(f) });
    while (queue.length) queue.shift()!();
    expect(await job.done).toBeTrue();
    expect(seen).toEqual([0.5, 1]);
  });

  it('chains jobs into one progress', () => {
    function* half(): JobSteps { yield 0.5; yield 1; }
    expect(drain(FrameJob.chain([{ weight: 1, steps: half }, { weight: 3, steps: half }]))).toEqual([0.125, 0.25, 0.625, 1]);
  });

  it('writes a relief recipe into every vertex, borders equal', () => {
    const g = grid();
    const recipe = ValleyRecipe.create();
    const progress = drain(new LayersJob(g, recipe).steps());
    expect(progress[progress.length - 1]).toBeCloseTo(1, 2);
    const layers = new LayerComposition(recipe, Heightmaps.areaOf(g));
    const [a, b] = g.all();
    const n1 = g.settings.resolution + 1;
    for (const k of [0, 37, n1 * n1 - 1]) {
      const i = k % n1, j = Math.floor(k / n1);
      expect(a.heights[k]).toBeCloseTo(layers.heightAt(a.originX + i * a.spacing, a.originZ + j * a.spacing), 4);
    }
    // The shared column is written by both chunks with the same heights.
    for (let j = 0; j < n1; j++) expect(a.heights[j * n1 + n1 - 1]).toBeCloseTo(b.heights[j * n1], 4);
  });

  it('writes the same relief as the engine without a mask', () => {
    const a = grid(), b = grid();
    TerrainRelief.generate(a, relief);
    drain(new ReliefJob(b, relief, null).steps());
    a.all().forEach((c, q) => expect(Array.from(b.all()[q].heights)).toEqual(Array.from(c.heights)));
  });

  it('acts only where the mask is painted', () => {
    const g = grid(), m = new ReliefMask(16);
    for (let k = 0; k < 20; k++) m.paint(g, 8, 16, { radius: 6, strength: 1, hardness: 0.9 }, 0.1);
    drain(new ReliefJob(g, relief, m).steps());
    const side = 17, s = 2;
    // Under the brush the relief, far from it the flat ground.
    const under = g.all()[0].heights[8 * side + 4];
    expect(under).not.toBe(0);
    expect(g.all()[0].heights[8 * side + 16]).toBe(0);
    expect(Array.from(g.all()[1].heights).every((h) => h === 0)).toBeTrue();
    expect(under).toBeCloseTo(g.heightAt(4 * s, 8 * s)!, 5);
  });

  it('erodes nothing outside the mask', () => {
    const g = grid();
    TerrainRelief.generate(g, { ...relief, amplitude: 80 });
    const before = g.all().map((c) => c.heights.slice());
    const m = new ReliefMask(16);
    for (let k = 0; k < 20; k++) m.paint(g, 8, 16, { radius: 6, strength: 1, hardness: 0.9 }, 0.1);
    drain(new ErosionJob({ grid: g }, { drops: 1, thermal: 4, talus: 20 }, m).steps());
    // The second chunk is unchanged, the painted spot is not.
    expect(Array.from(g.all()[1].heights)).toEqual(Array.from(before[1]));
    expect(Array.from(g.all()[0].heights)).not.toEqual(Array.from(before[0]));
  });

  it('reads a box of heights straight from the chunks', () => {
    const g = grid();
    TerrainRelief.generate(g, relief);
    const box = HeightBox.read(g, -2, -2, 34, 18);
    expect(box.has[0]).toBe(0);
    expect(box.heights[(2 + 8) * box.W + (2 + 16)]).toBe(g.all()[0].heights[8 * 17 + 16]);
    expect(box.heights[(2 + 3) * box.W + (2 + 20)]).toBe(g.all()[1].heights[3 * 17 + 4]);
  });

  it('weighs a vertex as the engine rules do', () => {
    const g = grid();
    TerrainRelief.generate(g, { ...relief, amplitude: 80 });
    const rules = { ...DEFAULT_EROSION_RULES, slope: [20, 50] as [number, number], heights: [-5, 30] as [number, number], fade: 4 };
    const box = HeightBox.read(g, 0, 0, 32, 16);
    const scratch = { layers: new Float32Array(8), biomes: new Float32Array(4) };
    for (const [gi, gj] of [[3, 4], [10, 10], [16, 8], [25, 2], [31, 15]]) {
      const ours = RuleWeights.at(box, { grid: g }, rules, gi, gj, 2, scratch);
      expect(ours).toBeCloseTo(RuledErosion.weight({ grid: g }, rules, gi * 2, gj * 2), 4);
    }
  });

  it('rebuilds a changed chunk at once and its waiting-free neighbours once at the end', () => {
    const g = grid();
    const [a, b] = g.all();
    const va = a.heightVersion, vb = b.heightVersion;
    const both = new StaleNeighbours(g, [a, b]);
    both.done(a);
    both.done(b);
    // a was done before b changed: it is rebuilt again at the end, b is not.
    expect(drain(both.flush()).length).toBe(1);
    expect(a.heightVersion).toBe(va + 2);
    expect(b.heightVersion).toBe(vb + 1);
  });
});
