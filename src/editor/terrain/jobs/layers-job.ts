// A relief recipe as a frame job: every chunk is rebuilt from flat ground,
// layer by layer, a few rows at a time.
import { TerrainGrid, Heightmaps } from 'omega-game-engine';
import { LayerComposition } from '../relief/layers/layer-composition';
import { ReliefRecipe } from '../relief/layers/layer-types';
import { ShapeBlobs } from '../relief/layers/shape-weights';
import { FrameJob, JobSteps } from './frame-job';
import { StaleNeighbours } from './stale-neighbours';

/** Rows of a chunk written between two yields. */
const ROWS_A_STEP = 4;

/** Writes a relief recipe into every chunk. */
export class LayersJob {
  constructor(
    private readonly grid: TerrainGrid,
    private readonly recipe: ReliefRecipe,
    private readonly blobs: ShapeBlobs = {},
  ) {}

  /**
   * Writes a recipe into every chunk.
   * @returns The job's steps.
   */
  *steps(): JobSteps {
    const { grid, recipe, blobs } = this;
    const layers = new LayerComposition(recipe, Heightmaps.areaOf(grid), blobs);
    const n = grid.settings.resolution, n1 = n + 1;
    const chunks = grid.all();
    if (!chunks.length) return;
    const total = chunks.length * n1;
    const rebuild = new StaleNeighbours(grid, chunks);
    let rows = 0;
    for (const c of chunks) {
      const sp = c.spacing;
      for (let j = 0; j <= n; j++) {
        const z = c.originZ + j * sp;
        for (let i = 0; i <= n; i++) c.heights[j * n1 + i] = layers.heightAt(c.originX + i * sp, z);
        rows++;
        if (j % ROWS_A_STEP === ROWS_A_STEP - 1 && j < n) yield rows / total;
      }
      rebuild.done(c);
      yield FrameJob.pauseAt(rows / total);
    }
    for (const f of rebuild.flush()) yield FrameJob.pauseAt(1 - 1e-3 * (1 - f));
  }
}

