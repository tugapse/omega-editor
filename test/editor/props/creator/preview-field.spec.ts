import { PreviewField } from '@editor/props/creator/preview/preview-field';

describe('Field of the grass preview', () => {
  it('is wider under taller grass', () => {
    expect(PreviewField.of(1).reach).toBeGreaterThan(PreviewField.of(0.1).reach);
  });

  it('has the tufts of its area, all inside it and always the same', () => {
    const shape = { reach: 2, density: 8 }, metres = 0.5, copies = PreviewField.copies(shape, metres), wanted = Math.PI * shape.reach ** 2 * shape.density;
    expect(Math.abs(copies.length - wanted)).toBeLessThan(wanted * 0.15);
    for (const { place: [x, y, z, size] } of copies) {
      expect(Math.hypot(x, z) * metres).toBeLessThanOrEqual(shape.reach + 1e-6);
      expect(y).toBe(0);
      expect(size >= 0.8 && size <= 1.2).toBeTrue();
    }
    expect(PreviewField.copies(shape, metres)).toEqual(copies);
  });
});
