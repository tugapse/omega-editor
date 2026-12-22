import { Heightmap } from 'omega-game-engine';
import { MAX_NEW_TERRAIN_CHUNKS, TerrainFactory } from 'src/editor/terrain/creation/terrain-factory';
import { MAX_HEIGHTMAP_CHUNKS, HeightmapTerrain } from 'src/editor/terrain/heightmap/heightmap-terrain';
import { LoadedHeightmap } from 'src/editor/terrain/heightmap/heightmap-file.service';

/**
 * Creates a heightmap where the values transition linearly from black (0) on the left
 * to white (65535) on the right.
 *
 * @param width The width of the heightmap.
 * @param height The height of the heightmap.
 * @returns {Heightmap} The generated heightmap object.
 */
function ramp(width: number, height: number): Heightmap {
  const data = new Uint16Array(width * height);
  for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) data[j * width + i] = Math.round((i / (width - 1)) * 65535);
  return { width, height, data };
}

const options = { width: 512, minHeight: 0, maxHeight: 100, smooth: false };

describe('terrain-factory', () => {
  it('makes a block of 128 cells for each 128 pixels', () => {
    const plan = HeightmapTerrain.plan(ramp(513, 257), options);
    expect(plan.chunksX).toBe(4);
    expect(plan.chunksZ).toBe(2);
    expect(plan.settings.resolution).toBe(128);
    expect(plan.settings.size).toBe(128);
    expect(plan.settings.heightRange).toEqual([0, 100]);
  });

  it('keeps the proportions in whole blocks', () => {
    const plan = HeightmapTerrain.plan(ramp(300, 200), options);
    expect([plan.chunksX, plan.chunksZ]).toEqual([2, 1]);
  });

  it('gives a small image one block', () => {
    const plan = HeightmapTerrain.plan(ramp(33, 33), options);
    expect(plan.chunksX * plan.chunksZ).toBe(1);
    expect(plan.settings.size).toBe(512);
  });

  it('keeps large images under the most blocks', () => {
    const plan = HeightmapTerrain.plan(ramp(4097, 4097), { ...options, width: 4096 });
    expect(plan.settings.resolution).toBe(256);
    expect(plan.chunksX * plan.chunksZ).toBeLessThanOrEqual(MAX_HEIGHTMAP_CHUNKS);
    expect(plan.settings.size * plan.chunksX).toBeCloseTo(4096);
  });

  it('writes the heights and leaves room to sculpt', () => {
    const loaded: LoadedHeightmap = { map: ramp(257, 257), bits: 16, fileName: 'ramp.r16' };
    const grid = HeightmapTerrain.grid(loaded, options);
    expect(grid.count).toBe(4);
    const n = grid.settings.resolution;
    expect(grid.vertexHeight(0, 0)).toBeCloseTo(0, 1);
    expect(grid.vertexHeight(2 * n, 0)).toBeCloseTo(100, 1);
    expect(grid.vertexHeight(n, n)).toBeCloseTo(50, 0);
    const [lo, hi] = grid.settings.heightRange;
    expect(lo).toBeLessThan(0);
    expect(hi).toBeGreaterThan(100);
  });

  it('makes a flat terrain of width × height chunks of the chosen size', () => {
    const g = TerrainFactory.flatGrid({ chunkSize: 64, resolution: 64, chunksX: 3, chunksZ: 2 });
    expect(g.count).toBe(6);
    expect(g.settings.size).toBe(64);
    expect(g.settings.resolution).toBe(64);
    expect(g.get(2, 1)).toBeDefined();
    expect(g.get(3, 0)).toBeUndefined();
  });

  it('keeps new terrain options to listed sizes and a sane number of chunks', () => {
    expect(TerrainFactory.clampOptions({ chunkSize: 100, resolution: 100, chunksX: 0, chunksZ: NaN }))
      .toEqual({ chunkSize: 128, resolution: 128, chunksX: 1, chunksZ: 1 });
    const big = TerrainFactory.clampOptions({ chunkSize: 128, resolution: 128, chunksX: 99, chunksZ: 99 });
    expect(big.chunksX).toBe(16);
    expect(big.chunksX * big.chunksZ).toBeLessThanOrEqual(MAX_NEW_TERRAIN_CHUNKS);
  });
});