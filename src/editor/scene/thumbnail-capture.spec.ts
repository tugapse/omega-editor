import { coverRect } from './thumbnail-capture';

describe('thumbnail-capture', () => {
  it('crops a wide view to 16:9 around its centre', () => {
    expect(coverRect(1920, 1080)).toEqual({ x: 0, y: 0, w: 1920, h: 1080 });
    const wide = coverRect(2000, 800);
    expect(wide.h).toBeCloseTo(800);
    expect(wide.w).toBeCloseTo(800 * 16 / 9);
    expect(wide.x).toBeCloseTo((2000 - 800 * 16 / 9) / 2);
    const tall = coverRect(800, 1000);
    expect(tall.w).toBeCloseTo(800);
    expect(tall.h).toBeCloseTo(450);
    expect(tall.y).toBeCloseTo(275);
  });
});
