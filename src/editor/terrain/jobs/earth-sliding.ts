import { HeightBox } from './height-box';

/** Vertices of earth sliding worked between two yields. */
const SLIDE_A_STEP = 60000;

/** Earth sliding down slopes steeper than it can stay on. */
export class EarthSliding {
  /**
   * Earth sliding (the engine's RuledErosion.thermal) on a height box, a few rows at
   * a time: in each round a vertex steeper than the talus to its lowest
   * neighbour gives it half the excess.
   * @param box The heights (changed in place).
   * @param rounds Rounds of sliding.
   * @param talus The steepest slope earth stays on (degrees).
   * @param spacing Metres between vertices.
   * @param region The part of the box it works on (box columns and rows, inclusive); all of it by default.
   * @returns Steps yielding how far it got (0 to 1).
   */
  static *steps(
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
}
