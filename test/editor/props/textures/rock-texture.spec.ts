import { ROCK_STARTS } from '@editor/props/generators/rock/rock-kinds';
import { DEFAULT_ROCK_RECIPE } from '@editor/props/prop-types';
import { RockTexture } from '@editor/props/textures/rock/rock-texture';

describe('The texture of rocks', () => {
  const mean = (px: Uint8ClampedArray, c: number, from = 0, to = px.length) => { let s = 0, n = 0; for (let i = from + c; i < to; i += 4) { s += px[i]; n++; } return s / n; };

  it('is the same drawn on the page or beside it', async () => {
    const request = { recipe: { ...DEFAULT_ROCK_RECIPE, moss: 0.4 }, seeds: [1, 14], size: 64 }, page = RockTexture.draw(request);
    expect([page.albedo.width, page.albedo.height]).toEqual([128, 64]);
    RockTexture.draw({ ...request, size: 32 });
    await RockTexture.prepare(request);
    const beside = RockTexture.draw(request);
    expect(beside).not.toBe(page);
    expect(beside.albedo.pixels).toEqual(page.albedo.pixels);
    expect(beside.relief.pixels).toEqual(page.relief.pixels);
  });

  it('has a relief that stands out of the mesh, and never faces inwards', () => {
    for (const s of ROCK_STARTS) {
      const { relief } = RockTexture.draw({ recipe: s.recipe, seeds: [1], size: 64 });
      let least = 255, most = 0;
      for (let i = 0; i < relief.pixels.length; i += 4) { least = Math.min(least, relief.pixels[i + 2]); most = Math.max(most, Math.abs(relief.pixels[i] - 128)); }
      expect(least).withContext(s.id).toBeGreaterThan(127);
      expect(most).withContext(s.id).toBeGreaterThan(20);
      expect(Math.abs(mean(relief.pixels, 0) - 128)).withContext(s.id).toBeLessThan(14);
    }
  });

  it('grows moss where it is asked for', () => {
    const green = (moss: number) => { const { pixels } = RockTexture.draw({ recipe: { ...DEFAULT_ROCK_RECIPE, moss, lichen: 0 }, seeds: [1], size: 64 }).albedo; return mean(pixels, 1) - mean(pixels, 2); };
    expect(green(1)).toBeGreaterThan(green(0) + 10);
  });

  it('draws only the one looked at', () => {
    const { albedo: { pixels, width } } = RockTexture.draw({ recipe: DEFAULT_ROCK_RECIPE, seeds: [1, 14], size: 32, only: 1 }), at = (x: number, y: number) => Array.from(pixels.subarray((y * width + x) * 4, (y * width + x) * 4 + 3));
    expect(at(8, 8)).toEqual([128, 128, 128]);
    expect(at(40, 8)).not.toEqual([128, 128, 128]);
  });
});
