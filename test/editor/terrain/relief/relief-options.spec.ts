import { TerrainBehaviour } from 'omega-game-engine';
import { RELIEF_DEFAULT, RELIEF_GROUPS, RELIEF_PRESETS, ReliefOptions } from 'src/editor/terrain/relief/relief-options';
import { ReliefPreviewRenderer } from 'src/editor/terrain/relief/relief-preview-renderer';
import { BiomeEditor } from 'src/editor/terrain/relief/biome-editor';
import { FreeCells } from '@editor/terrain/tools/free-cells';
import { BrushSize } from '@editor/terrain/tools/brush-size';

/**
 * @description Tests the functionality of the terrain generator module, covering relief calculation,
 * biome manipulation, and terrain preview rendering.
 */
describe('ReliefOptions', () => {
  /**
   * @description Tests that ReliefOptions.from correctly handles null inputs and correctly parses partial
   * relief configuration objects, defaulting missing values to RELIEF_DEFAULT.
   */
  it('fills what a terrain saved with the defaults, ignoring junk', () => {
    expect(ReliefOptions.from(null)).toEqual(RELIEF_DEFAULT);
    const r = ReliefOptions.from({ seed: 4, amplitude: 90, octaves: 7, ridges: NaN } as any);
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
    const r = ReliefOptions.withPreset({ ...RELIEF_DEFAULT, seed: 77 }, 'mountains');
    expect(r.seed).toBe(77);
    expect(r.amplitude).toBe(180);
    expect(ReliefOptions.matchingPreset(r)).toBe('mountains');
    expect(ReliefOptions.matchingPreset(RELIEF_DEFAULT)).toBe('default');
    expect(ReliefOptions.matchingPreset({ ...r, octaves: 2 })).toBeNull();
    expect(ReliefOptions.withPreset(r, 'nope')).toBe(r);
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
    expect(ReliefOptions.format(scale, 256)).toBe('256 m');
    expect(ReliefOptions.format(ridges, 0.3)).toBe('30%');
    expect(ReliefOptions.format(curve, 1.4)).toBe('1.40');
  });

  /**
   * @description Tests the biome manipulation functions: setting biomes, ensuring correct ordering,
   * adding/removing biomes while maintaining constraints, and checking for deep equality.
   */
  it('edits biomes keeping their edges in order and the last one at the top', () => {
    let b = BiomeEditor.starting();
    expect(b.biomes.length).toBe(4);
    b = BiomeEditor.update(b, 1, { upTo: 0.1 });
    expect(b.biomes[1].upTo).toBeGreaterThan(b.biomes[0].upTo);
    b = BiomeEditor.update(b, 0, { trees: 0.2, name: 'Beach' });
    expect(b.biomes[0].trees).toBe(0.2);
    expect(b.biomes[0].name).toBe('Beach');
    expect(BiomeEditor.add(b).biomes.length).toBe(4); // at most four
    b = BiomeEditor.remove(b, 3);
    expect(b.biomes.length).toBe(3);
    expect(b.biomes[2].upTo).toBe(1);
    b = BiomeEditor.add(b);
    expect(b.biomes.length).toBe(4);
    expect(b.biomes[2].upTo).toBeLessThan(1);
    expect(b.biomes[3].upTo).toBe(1);
    expect(BiomeEditor.same(b, JSON.parse(JSON.stringify(b)))).toBeTrue();
    expect(BiomeEditor.same(b, BiomeEditor.starting())).toBeFalse();
  });

  /**
   * @description Tests the BiomeEditor.toggleLayer function, ensuring that toggling a layer off,
   * and then toggling it back on, correctly restores the state to 'all' (undefined).
   */
  it('toggles a biome\'s layers, back to "all" when every one is on', () => {
    let b = BiomeEditor.starting();
    expect(BiomeEditor.hasLayer(b.biomes[0], 2)).toBeTrue();
    b = BiomeEditor.toggleLayer(b, 0, 2, 4);
    expect(b.biomes[0].layers).toEqual([0, 1, 3]);
    expect(BiomeEditor.hasLayer(b.biomes[0], 2)).toBeFalse();
    b = BiomeEditor.toggleLayer(b, 0, 2, 4);
    expect(b.biomes[0].layers).toBeUndefined();
  });

  /**
   * @description Tests that ReliefPreviewRenderer.relief correctly tints the resulting preview image based on
   * the biome colors assigned to the biomes structure.
   */
  it('tints the preview by biome', () => {
    const area = { x0: 0, z0: 0, x1: 4000, z1: 4000 };
    const biomes = BiomeEditor.starting();
    biomes.biomes.forEach((x) => (x.color = [1, 0, 0]));
    const p = ReliefPreviewRenderer.relief({ ...RELIEF_DEFAULT }, area, 16, biomes);
    for (let k = 0; k < p.rgba.length; k += 4) expect(p.rgba[k + 1]).toBe(0);
  });

  /**
   * @description Tests that ReliefPreviewRenderer.relief generates an opaque preview image whose height range
   * correctly spans the amplitude defined in the relief settings.
   */
  it('draws an opaque preview spanning the relief\'s heights', () => {
    const p = ReliefPreviewRenderer.relief({ ...RELIEF_DEFAULT, amplitude: 100 }, { x0: 0, z0: 0, x1: 256, z1: 256 }, 32);
    expect(p.rgba.length).toBe(32 * 32 * 4);
    expect(p.max - p.min).toBeGreaterThan(10);
    for (let k = 3; k < p.rgba.length; k += 4) expect(p.rgba[k]).toBe(255);
  });

  /**
   * @description Tests the BrushSize.afterWheel function, ensuring it correctly calculates the brush size
   * based on the input values and adheres to defined constraints (minimum/maximum).
   */
  it('resizes the brush with the wheel, at least a metre a notch, within its range', () => {
    expect(BrushSize.afterWheel(10, 1)).toBe(11);
    expect(BrushSize.afterWheel(40, 1)).toBe(45);
    expect(BrushSize.afterWheel(10, -1)).toBe(9);
    expect(BrushSize.afterWheel(2, 1)).toBe(3);
    expect(BrushSize.afterWheel(1, -1)).toBe(1);
    expect(BrushSize.afterWheel(78, 1)).toBe(80);
  });

  /**
   * @description Tests the FreeCells.of function to identify valid, adjacent cells in the terrain grid.
   * It also tests FreeCells.onRay to verify raycasting correctly finds the first intersecting cell
   * at the correct height, and correctly misses when the ray is obstructed.
   */
  it('finds the free cells beside the chunks at the height of the rim, and the one a ray meets', () => {
    const t = new TerrainBehaviour({} as WebGL2RenderingContext, { resolution: 16, size: 64, heightRange: [-64, 192], splatResolution: 16 });
    t.grid.add(0, 0).heights.fill(10);
    t.grid.add(1, 0).heights.fill(30);
    const cells = FreeCells.of(t);
    expect(cells.map((c) => `${c.cx},${c.cz}`).sort()).toEqual(['-1,0', '0,-1', '0,1', '1,-1', '1,1', '2,0']);
    const west = cells.find((c) => c.cx === -1)!;
    expect(west.y).toBeCloseTo(10, 3);
    expect(cells.find((c) => c.cx === 2)!.y).toBeCloseTo(30, 3);
    expect([west.x0, west.z0, west.x1, west.z1]).toEqual([-64, 0, 0, 64]);
    // Looking down onto the west cell from above it.
    const hit = FreeCells.onRay(cells, [-32, 100, 32], [0, -1, 0]);
    expect(hit?.cell).toBe(west);
    expect(hit!.t).toBeCloseTo(90, 3);
    expect(FreeCells.onRay(cells, [32, 100, 32], [0, -1, 0])).toBeNull();
    expect(FreeCells.onRay(cells, [-32, 100, 32], [1, 0, 0])).toBeNull();
  });
});