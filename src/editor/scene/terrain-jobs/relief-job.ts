// The relief generator as a frame job: it writes the relief into the chunks a
// few rows at a time, blended into the heights there by the mask
// (h + m × (relief − h)). Without a mask it is the engine's generateRelief.
import { gridArea, heightField, ReliefFieldOptions, TerrainGrid } from 'omega-game-engine';
import { maskAtVertex, maskKey, ReliefMask } from '../relief-mask';
import { FrameJob, JobSteps } from './frame-job';
import { StaleNeighbours } from './stale-neighbours';

/** Rows of a chunk written between two yields. */
const ROWS_A_STEP = 8;

/**
 * Writes a relief into every chunk, blended by a mask.
 * @param grid The grid to write.
 * @param options The relief (the engine's options).
 * @param mask Where it acts; null for everywhere.
 * @returns The job's steps.
 */
export function* reliefSteps(grid: TerrainGrid, options: ReliefFieldOptions, mask: ReliefMask | null): JobSteps {
  const height = heightField(options, gridArea(grid), null, grid.biomeOverrides());
  const n = grid.settings.resolution, n1 = n + 1;
  // Unpainted chunks of a mask read straight are left alone.
  const chunks = grid.all().filter((c) => !mask || mask.inverted || mask.chunks.has(maskKey(c.cx, c.cz)));
  if (!chunks.length) return;
  const total = chunks.length * n1;
  const rebuild = new StaleNeighbours(grid, chunks);
  let rows = 0;
  for (const c of chunks) {
    const sp = c.spacing;
    for (let j = 0; j <= n; j++) {
      for (let i = 0; i <= n; i++) {
        const k = j * n1 + i;
        const m = mask ? maskAtVertex(mask, c.cx, c.cz, k) : 1;
        if (m <= 0) continue;
        const h = height(c.originX + i * sp, c.originZ + j * sp);
        c.heights[k] = m >= 1 ? h : c.heights[k] + (h - c.heights[k]) * m;
      }
      rows++;
      if (j % ROWS_A_STEP === ROWS_A_STEP - 1 && j < n) yield rows / total;
    }
    rebuild.done(c);
    yield FrameJob.pauseAt(rows / total);
  }
  // The neighbours' normals along the borders read these heights (one a frame, at the end).
  for (const f of rebuild.flush()) yield FrameJob.pauseAt(1 - 1e-3 * (1 - f));
}
