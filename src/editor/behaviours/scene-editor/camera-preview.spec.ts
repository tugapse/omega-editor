import { previewRect } from './camera-preview';

describe('previewRect', () => {
  it('sits in the bottom-right corner, a quarter of the width', () => {
    expect(previewRect(1200, 800, 16 / 9)).toEqual({ x: 1200 - 300 - 12, y: 12, width: 300, height: 169 });
  });
  it('is at most 360 px wide', () => {
    expect(previewRect(3000, 2000, 16 / 9)!.width).toBe(360);
  });
  it('a tall shape is limited by the height', () => {
    const r = previewRect(1200, 600, 9 / 16)!;
    expect(r.height).toBe(240);
    expect(r.width).toBe(135);
  });
  it('none in a tiny viewport', () => {
    expect(previewRect(150, 100, 1)).toBeNull();
  });
});
