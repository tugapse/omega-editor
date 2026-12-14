// A relief recipe as a frame job: every chunk is rebuilt from flat ground,
// layer by layer, a few rows at a time.
import { gridArea, TerrainGrid } from 'omega-game-engine';
import { composeLayers, heightAt } from '../relief-layers/compose';
import { ReliefRecipe } from '../relief-layers/layer-types';
import { ShapeBlobs } from '../relief-layers/layer-shapes';
import { JobSteps, pauseAt } from './frame-job';
import { StaleNeighbours } from './stale-neighbours';

/** Rows of a chunk written between two yields. */
const ROWS_A_STEP = 4;

/**
 * Writes a recipe into every chunk.
 * @param grid The grid to write.
 * @param recipe The recipe.
 * @param blobs Its painted maps.
 * @returns The job's steps.
 */
export function* layersSteps(grid: TerrainGrid, recipe: ReliefRecipe, blobs: ShapeBlobs = {}): JobSteps {
  const layers = composeLayers(recipe, gridArea(grid), blobs);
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
      for (let i = 0; i <= n; i++) c.heights[j * n1 + i] = heightAt(layers, c.originX + i * sp, z);
      rows++;
      if (j % ROWS_A_STEP === ROWS_A_STEP - 1 && j < n) yield rows / total;
    }
    rebuild.done(c);
    yield pauseAt(rows / total);
  }
  for (const f of rebuild.flush()) yield pauseAt(1 - 1e-3 * (1 - f));
}
