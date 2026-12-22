import { CameraPreview } from 'src/editor/viewport/scene-editor/camera-preview';

/**
 * @description Tests the functionality of the CameraPreview.rect function, ensuring it calculates
 * the correct position and dimensions for a camera preview rectangle based on viewport
 * size and aspect ratio under various constraints.
 */
describe('CameraPreview.rect', () => {
  /**
   * @description Verifies that the preview rectangle is positioned correctly in the bottom-right corner
   * and occupies a specific fraction of the viewport width.
   * @param {number} width - The total width of the viewport.
   * @param {number} height - The total height of the viewport.
   * @param {number} aspectRatio - The desired aspect ratio (width / height).
   * @returns {void}
   */
  it('sits in the bottom-right corner, a quarter of the width', () => {
    expect(CameraPreview.rect(1200, 800, 16 / 9)).toEqual({ x: 1200 - 300 - 12, y: 12, width: 300, height: 169 });
  });
  /**
   * @description Ensures that the calculated width of the preview rectangle does not exceed 360 pixels,
   * even when the viewport is very large.
   * @param {number} width - The total width of the viewport.
   * @param {number} height - The total height of the viewport.
   * @param {number} aspectRatio - The desired aspect ratio (width / height).
   * @returns {void}
   */
  it('is at most 360 px wide', () => {
    expect(CameraPreview.rect(3000, 2000, 16 / 9)!.width).toBe(360);
  });
  /**
   * @description Tests the scenario where the aspect ratio is tall (e.g., 9/16), ensuring the height
   * constraint limits the dimensions correctly.
   * @param {number} width - The total width of the viewport.
   * @param {number} height - The total height of the viewport.
   * @param {number} aspectRatio - The desired aspect ratio (width / height).
   * @returns {void}
   */
  it('a tall shape is limited by the height', () => {
    const r = CameraPreview.rect(1200, 600, 9 / 16)!;
    expect(r.height).toBe(240);
    expect(r.width).toBe(135);
  });
  /**
   * @description Confirms that if the viewport is too small, the preview rectangle calculation returns null.
   * @param {number} width - The total width of the viewport.
   * @param {number} height - The total height of the viewport.
   * @param {number} aspectRatio - The desired aspect ratio (width / height).
   * @returns {void}
   */
  it('none in a tiny viewport', () => {
    expect(CameraPreview.rect(150, 100, 1)).toBeNull();
  });
});