import { GRASS_STARTS, GrassKindId } from '@editor/props/generators/grass/grass-kinds';
import { GrassTexture } from '@editor/props/textures/grass/grass-texture';

const draw = (id: GrassKindId) => GrassTexture.draw(GRASS_STARTS.find((s) => s.id === id)!.recipe, 1);

describe('Grass texture', () => {
  it('has no holes when the grass is only blades', () => {
    const { pixels } = draw('meadow');
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] !== 255) return fail(`a hole at ${i}`);
    expect(pixels.length).toBeGreaterThan(0);
  });

  it('draws each kind of head with nothing around it, on the right half', () => {
    for (const id of ['tall', 'clover', 'flowers'] as const) {
      const { pixels, width, height } = draw(id), seen = { left: 0, right: 0 };
      for (let i = 0; i < width * height; i++) if (pixels[i * 4 + 3]) seen[i % width < width / 2 ? 'left' : 'right']++;
      const half = (width * height) / 2;
      expect(seen.left).withContext(id).toBe(half);
      expect(seen.right).withContext(id).toBeGreaterThan(half * 0.1);
      expect(seen.right).withContext(id).toBeLessThan(half * 0.9);
    }
  });
});
