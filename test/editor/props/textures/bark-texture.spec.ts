import { BARK_KINDS } from 'src/editor/props/prop-types';
import { BARK_PATTERNS } from 'src/editor/props/textures/bark/bark-patterns';
import { BarkTexture } from 'src/editor/props/textures/bark/bark-texture';

describe('bark', () => {
  it('of every kind joins itself on all sides', () => {
    for (const kind of BARK_KINDS) {
      const at = BARK_PATTERNS[kind];
      for (let i = 0; i < 40; i++) {
        const k = i / 40;
        expect(at(0, k, 5).height).withContext(`${kind} round`).toBeCloseTo(at(1, k, 5).height, 4);
        expect(at(k, 0, 5).light).withContext(`${kind} up`).toBeCloseTo(at(k, 1, 5).light, 4);
      }
    }
  });

  it('is a pattern of its own for each kind, from grooves to bark', () => {
    const seen = new Set<string>();
    for (const kind of BARK_KINDS) {
      const { lights, heights } = BarkTexture.tile(kind, 3, 64);
      expect(lights.every((l) => l >= 0 && l <= 1)).withContext(kind).toBeTrue();
      expect(Math.max(...lights) - Math.min(...lights)).withContext(kind).toBeGreaterThan(0.15);
      seen.add(heights.slice(0, 20).join());
      expect(BarkTexture.tile(kind, 3, 64).heights).toBe(heights);
    }
    expect(seen.size).toBe(BARK_KINDS.length);
  });
});
