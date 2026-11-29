import { wheelBrushSize } from '@editor/behaviours/scene-editor/terrain-edit.behaviour';
import {
  formatReliefValue, matchingReliefPreset, RELIEF_DEFAULT, RELIEF_GROUPS, RELIEF_PRESETS, reliefFrom, reliefPreview, withPreset,
} from './terrain-generator';

describe('terrain-generator', () => {
  it('fills what a terrain saved with the defaults, ignoring junk', () => {
    expect(reliefFrom(null)).toEqual(RELIEF_DEFAULT);
    const r = reliefFrom({ seed: 4, amplitude: 90, octaves: 7, ridges: NaN } as any);
    expect(r.seed).toBe(4);
    expect(r.amplitude).toBe(90);
    expect(r.octaves).toBe(7);
    expect(r.ridges).toBe(RELIEF_DEFAULT.ridges);
    expect(r.sharpness).toBe(RELIEF_DEFAULT.sharpness);
  });

  it('applies a preset keeping the seed, and recognises it', () => {
    const r = withPreset({ ...RELIEF_DEFAULT, seed: 77 }, 'mountains');
    expect(r.seed).toBe(77);
    expect(r.amplitude).toBe(180);
    expect(matchingReliefPreset(r)).toBe('mountains');
    expect(matchingReliefPreset(RELIEF_DEFAULT)).toBe('default');
    expect(matchingReliefPreset({ ...r, octaves: 2 })).toBeNull();
    expect(withPreset(r, 'nope')).toBe(r);
  });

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

  it('formats values as their fields show them', () => {
    const [scale] = RELIEF_GROUPS[0].fields;
    const ridges = RELIEF_GROUPS[1].fields[2];
    const curve = RELIEF_GROUPS[2].fields[0];
    expect(formatReliefValue(scale, 256)).toBe('256 m');
    expect(formatReliefValue(ridges, 0.3)).toBe('30%');
    expect(formatReliefValue(curve, 1.4)).toBe('1.40');
  });

  it('draws an opaque preview spanning the relief\'s heights', () => {
    const p = reliefPreview({ ...RELIEF_DEFAULT, amplitude: 100 }, { x0: 0, z0: 0, x1: 256, z1: 256 }, 32);
    expect(p.rgba.length).toBe(32 * 32 * 4);
    expect(p.max - p.min).toBeGreaterThan(10);
    for (let k = 3; k < p.rgba.length; k += 4) expect(p.rgba[k]).toBe(255);
  });

  it('resizes the brush with the wheel, at least a metre a notch, within its range', () => {
    expect(wheelBrushSize(10, 1)).toBe(11);
    expect(wheelBrushSize(40, 1)).toBe(45);
    expect(wheelBrushSize(10, -1)).toBe(9);
    expect(wheelBrushSize(2, 1)).toBe(3);
    expect(wheelBrushSize(1, -1)).toBe(1);
    expect(wheelBrushSize(78, 1)).toBe(80);
  });
});
