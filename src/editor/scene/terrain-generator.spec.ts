import { TerrainBehaviour } from 'omega-game-engine';
import { freeCellOnRay, freeCells, wheelBrushSize } from '@editor/behaviours/scene-editor/terrain-edit.behaviour';
import {
  addBiome, biomeHasLayer, formatReliefValue, matchingReliefPreset, RELIEF_DEFAULT, RELIEF_GROUPS, RELIEF_PRESETS,
  reliefFrom, reliefPreview, removeBiome, sameBiomes, setBiome, startingBiomes, toggleBiomeLayer, withPreset,
} from './terrain-generator';

/**
 * @description Tests the functionality of the terrain generator module, covering relief calculation,
 * biome manipulation, and terrain preview rendering.
 */
describe('terrain-generator', () => {
  /**
   * @description Tests that reliefFrom correctly handles null inputs and correctly parses partial
   * relief configuration objects, defaulting missing values to RELIEF_DEFAULT.
   */
  it('fills what a terrain saved with the defaults, ignoring junk', () => {
    expect(reliefFrom(null)).toEqual(RELIEF_DEFAULT);
    const r = reliefFrom({ seed: 4, amplitude: 90, octaves: 7, ridges: NaN } as any);
    expect(r.seed).toBe(4);
    expect(r.amplitude).toBe(90);
    expect(r.octaves).toBe(7);
    expect(r.ridges).toBe(RELIEF_DEFAULT.ridges);
    expect(r.sharpness).toBe(RELIEF_DEFAULT.sharpness);
  });

  /**
   * @description Tests applying a preset to a relief configuration while preserving the seed,
   * and verifies the preset recognition logic.
   */
  it('applies a preset keeping the seed, and recognises it', () => {
    const r = withPreset({ ...RELIEF_DEFAULT, seed: 77 }, 'mountains');
    expect(r.seed).toBe(77);
    expect(r.amplitude).toBe(180);
    expect(matchingReliefPreset(r)).toBe('mountains');
    expect(matchingReliefPreset(RELIEF_DEFAULT)).toBe('default');
    expect(matchingReliefPreset({ ...r, octaves: 2 })).toBeNull();
    expect(withPreset(r, 'nope')).toBe(r);
  });

  /**
   * @description Verifies that every numeric field defined across all relief groups is present
   * in every preset's settings, and that these values fall within their defined min/max ranges.
   */
  it('has a field for every number but the seed, inside every preset\'s range', () => {
    const keys: string[] = RELIEF_GROUPS.flatMap((g) => g.fields.map((f) => f.key as string)).sort();
    expect(keys).toEqual(Object.keys(RELIEF_DEFAULT).filter((k) => k !== 'seed').sort());
    for (const p of RELIEF_PRESETS) {
      for (const f of RELIEF_GROUPS.flatMap((g) => g.fields)) {
        expect(p.settings[f.key]).toBeGreaterThanOrEqual(f.min);
        expect(p.settings[f.key]).toBeLessThanOrEqual(f.max);
      }
    }
  });

  /**
   * @description Tests the formatting utility to ensure numerical relief values are displayed
   * according to their associated field type (e.g., meters, percentage, fixed decimal).
   */
  it('formats values as their fields show them', () => {
    const [scale] = RELIEF_GROUPS[0].fields;
    const ridges = RELIEF_GROUPS[1].fields[2];
    const curve = RELIEF_GROUPS[2].fields[0];
    expect(formatReliefValue(scale, 256)).toBe('256 m');
    expect(formatReliefValue(ridges, 0.3)).toBe('30%');
    expect(formatReliefValue(curve, 1.4)).toBe('1.40');
  });

  /**
   * @description Tests the biome manipulation functions: setting biomes, ensuring correct ordering,
   * adding/removing biomes while maintaining constraints, and checking for deep equality.
   */
  it('edits biomes keeping their edges in order and the last one at the top', () => {
    let b = startingBiomes();
    expect(b.biomes.length).toBe(4);
    b = setBiome(b, 1, { upTo: 0.1 });
    expect(b.biomes[1].upTo).toBeGreaterThan(b.biomes[0].upTo);
    b = setBiome(b, 0, { trees: 0.2, name: 'Beach' });
    expect(b.biomes[0].trees).toBe(0.2);
    expect(b.biomes[0].name).toBe('Beach');
    expect(addBiome(b).biomes.length).toBe(4); // at most four
    b = removeBiome(b, 3);
    expect(b.biomes.length).toBe(3);
    expect(b.biomes[2].upTo).toBe(1);
    b = addBiome(b);
    expect(b.biomes.length).toBe(4);
    expect(b.biomes[2].upTo).toBeLessThan(1);
    expect(b.biomes[3].upTo).toBe(1);
    expect(sameBiomes(b, JSON.parse(JSON.stringify(b)))).toBeTrue();
    expect(sameBiomes(b, startingBiomes())).toBeFalse();
  });

  /**
   * @description Tests the toggleBiomeLayer function, ensuring that toggling a layer off,
   * and then toggling it back on, correctly restores the state to 'all' (undefined).
   */
  it('toggles a biome\'s layers, back to "all" when every one is on', () => {
    let b = startingBiomes();
    expect(biomeHasLayer(b.biomes[0], 2)).toBeTrue();
    b = toggleBiomeLayer(b, 0, 2, 4);
    expect(b.biomes[0].layers).toEqual([0, 1, 3]);
    expect(biomeHasLayer(b.biomes[0], 2)).toBeFalse();
    b = toggleBiomeLayer(b, 0, 2, 4);
    expect(b.biomes[0].layers).toBeUndefined();
  });

  /**
   * @description Tests that reliefPreview correctly tints the resulting preview image based on
   * the biome colors assigned to the biomes structure.
   */
  it('tints the preview by biome', () => {
    const area = { x0: 0, z0: 0, x1: 4000, z1: 4000 };
    const biomes = startingBiomes();
    biomes.biomes.forEach((x) => (x.color = [1, 0, 0]));
    const p = reliefPreview({ ...RELIEF_DEFAULT }, area, 16, biomes);
    for (let k = 0; k < p.rgba.length; k += 4) expect(p.rgba[k + 1]).toBe(0);
  });

  /**
   * @description Tests that reliefPreview generates an opaque preview image whose height range
   * correctly spans the amplitude defined in the relief settings.
   */
  it('draws an opaque preview spanning the relief\'s heights', () => {
    const p = reliefPreview({ ...RELIEF_DEFAULT, amplitude: 100 }, { x0: 0, z0: 0, x1: 256, z1: 256 }, 32);
    expect(p.rgba.length).toBe(32 * 32 * 4);
    expect(p.max - p.min).toBeGreaterThan(10);
    for (let k = 3; k < p.rgba.length; k += 4) expect(p.rgba[k]).toBe(255);
  });

  /**
   * @description Tests the wheelBrushSize function, ensuring it correctly calculates the brush size
   * based on the input values and adheres to defined constraints (minimum/maximum).
   */
  it('resizes the brush with the wheel, at least a metre a notch, within its range', () => {
    expect(wheelBrushSize(10, 1)).toBe(11);
    expect(wheelBrushSize(40, 1)).toBe(45);
    expect(wheelBrushSize(10, -1)).toBe(9);
    expect(wheelBrushSize(2, 1)).toBe(3);
    expect(wheelBrushSize(1, -1)).toBe(1);
    expect(wheelBrushSize(78, 1)).toBe(80);
  });

  /**
   * @description Tests the freeCells function to identify valid, adjacent cells in the terrain grid.
   * It also tests freeCellOnRay to verify raycasting correctly finds the first intersecting cell
   * at the correct height, and correctly misses when the ray is obstructed.
   */
  it('finds the free cells beside the chunks at the height of the rim, and the one a ray meets', () => {
    const t = new TerrainBehaviour({} as WebGL2RenderingContext, { resolution: 16, size: 64, heightRange: [-64, 192], splatResolution: 16 });
    t.grid.add(0, 0).heights.fill(10);
    t.grid.add(1, 0).heights.fill(30);
    const cells = freeCells(t);
    expect(cells.map((c) => `${c.cx},${c.cz}`).sort()).toEqual(['-1,0', '0,-1', '0,1', '1,-1', '1,1', '2,0']);
    const west = cells.find((c) => c.cx === -1)!;
    expect(west.y).toBeCloseTo(10, 3);
    expect(cells.find((c) => c.cx === 2)!.y).toBeCloseTo(30, 3);
    expect([west.x0, west.z0, west.x1, west.z1]).toEqual([-64, 0, 0, 64]);
    // Looking down onto the west cell from above it.
    const hit = freeCellOnRay(cells, [-32, 100, 32], [0, -1, 0]);
    expect(hit?.cell).toBe(west);
    expect(hit!.t).toBeCloseTo(90, 3);
    expect(freeCellOnRay(cells, [32, 100, 32], [0, -1, 0])).toBeNull();
    expect(freeCellOnRay(cells, [-32, 100, 32], [1, 0, 0])).toBeNull();
  });
});