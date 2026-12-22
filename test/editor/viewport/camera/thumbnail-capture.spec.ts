import { ThumbnailCapture } from 'src/editor/viewport/camera/thumbnail-capture';

/**
 * @description Tests the thumbnail-capture utility function to ensure it correctly calculates
 * the bounding rectangle for a 16:9 crop centered within a given aspect ratio.
 * @file thumbnail-capture.spec.ts
 */
describe('thumbnail-capture', () => {
  /**
   * @description Tests the core logic of ThumbnailCapture.coverRect for various aspect ratios.
   * It verifies that a square-like input (1920x1080) returns itself, and checks
   * calculations for wide and tall inputs to ensure correct centering and scaling.
   */
  it('crops a wide view to 16:9 around its centre', () => {
    expect(ThumbnailCapture.coverRect(1920, 1080)).toEqual({ x: 0, y: 0, w: 1920, h: 1080 });
    const wide = ThumbnailCapture.coverRect(2000, 800);
    expect(wide.h).toBeCloseTo(800);
    expect(wide.w).toBeCloseTo(800 * 16 / 9);
    expect(wide.x).toBeCloseTo((2000 - 800 * 16 / 9) / 2);
    const tall = ThumbnailCapture.coverRect(800, 1000);
    expect(tall.w).toBeCloseTo(800);
    expect(tall.h).toBeCloseTo(450);
    expect(tall.y).toBeCloseTo(275);
  });
});