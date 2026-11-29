import { Heightmap } from 'omega-game-engine';
import { heightmapGrid, LoadedHeightmap, MAX_HEIGHTMAP_CHUNKS, planHeightmapTerrain } from './terrain-factory';

/** A map rising from black on the left to white on the right. */
function ramp(width: number, height: number): Heightmap {
  const data = new Uint16Array(width * height);
  for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) data[j * width + i] = Math.round((i / (width - 1)) * 65535);
  return { width, height, data };
}

const options = { width: 512, minHeight: 0, maxHeight: 100, smooth: false };

describe('terrain-factory', () => {
  it('makes a block of 128 cells for each 128 pixels', () => {
    const plan = planHeightmapTerrain(ramp(513, 257), options);
    expect(plan.chunksX).toBe(4);
    expect(plan.chunksZ).toBe(2);
    expect(plan.settings.resolution).toBe(128);
    expect(plan.settings.size).toBe(128);
    expect(plan.settings.heightRange).toEqual([0, 100]);
  });

  it('keeps the proportions in whole blocks', () => {
    const plan = planHeightmapTerrain(ramp(300, 200), options);
    expect([plan.chunksX, plan.chunksZ]).toEqual([2, 1]);
  });

  it('gives a small image one block', () => {
    const plan = planHeightmapTerrain(ramp(33, 33), options);
    expect(plan.chunksX * plan.chunksZ).toBe(1);
    expect(plan.settings.size).toBe(512);
  });

  it('keeps large images under the most blocks', () => {
    const plan = planHeightmapTerrain(ramp(4097, 4097), { ...options, width: 4096 });
    expect(plan.settings.resolution).toBe(256);
    expect(plan.chunksX * plan.chunksZ).toBeLessThanOrEqual(MAX_HEIGHTMAP_CHUNKS);
    expect(plan.settings.size * plan.chunksX).toBeCloseTo(4096);
  });

  it('writes the heights and leaves room to sculpt', () => {
    const loaded: LoadedHeightmap = { map: ramp(257, 257), bits: 16, fileName: 'ramp.r16' };
    const grid = heightmapGrid(loaded, options);
    expect(grid.count).toBe(4);
    const n = grid.settings.resolution;
    expect(grid.vertexHeight(0, 0)).toBeCloseTo(0, 1);
    expect(grid.vertexHeight(2 * n, 0)).toBeCloseTo(100, 1);
    expect(grid.vertexHeight(n, n)).toBeCloseTo(50, 0);
    const [lo, hi] = grid.settings.heightRange;
    expect(lo).toBeLessThan(0);
    expect(hi).toBeGreaterThan(100);
  });
});
