import { ImageViews } from '@editor/assets/explorer/components/image-preview/image-view';

describe('ImageViews', () => {
  const box = { width: 832, height: 532 };

  it('grows a small image by a whole size to fill the box, centred', () => {
    const view = ImageViews.fit({ width: 16, height: 16 }, box);
    expect(view.scale).toBe(31); // (532 − 32) / 16 = 31.25
    expect(view.x).toBe((832 - 16 * 31) / 2);
    expect(view.y).toBe((532 - 16 * 31) / 2);
  });

  it('shrinks a large image to fit, without rounding', () => {
    const view = ImageViews.fit({ width: 4000, height: 1000 }, box);
    expect(view.scale).toBeCloseTo(800 / 4000, 6);
  });

  it('keeps the point under the pointer still when zooming', () => {
    const view = { scale: 2, x: 10, y: 20 };
    const next = ImageViews.zoomAt(view, 8, 110, 60);
    // Image point under (110, 60): ((110 − 10) / 2, (60 − 20) / 2) = (50, 20).
    expect((110 - next.x) / next.scale).toBeCloseTo(50, 6);
    expect((60 - next.y) / next.scale).toBeCloseTo(20, 6);
  });

  it('steps through the zoom levels and stops at the ends', () => {
    expect(ImageViews.step(1, 1)).toBe(2);
    expect(ImageViews.step(1, -1)).toBe(0.5);
    expect(ImageViews.step(2.5, 1)).toBe(3);
    expect(ImageViews.step(2.5, -1)).toBe(2);
    expect(ImageViews.step(64, 1)).toBe(64);
    expect(ImageViews.step(0.05, -1)).toBe(0.05);
  });

  it('zooms in with the wheel up and out with it down, within the limits', () => {
    expect(ImageViews.wheel(1, -100)).toBeCloseTo(1.2, 6);
    expect(ImageViews.wheel(1, 100)).toBeCloseTo(1 / 1.2, 6);
    expect(ImageViews.wheel(60, -1000)).toBe(ImageViews.MAX_SCALE);
  });

  it('moves and shows the zoom as a percentage', () => {
    expect(ImageViews.pan({ scale: 3, x: 1, y: 2 }, 5, -4)).toEqual({ scale: 3, x: 6, y: -2 });
    expect(ImageViews.percent(31)).toBe('3100%');
    expect(ImageViews.percent(0.25)).toBe('25%');
  });
});
