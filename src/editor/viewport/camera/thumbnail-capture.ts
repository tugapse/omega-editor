/** Size of the pictures taken of scenes and prefabs (16:9). */
export const THUMBNAIL_WIDTH = 480;
export const THUMBNAIL_HEIGHT = 270;

/** Takes a scene's thumbnail from the canvas. */
export class ThumbnailCapture {
  /**
   * Calculates the rectangular region within a source image that, when scaled to fit a target
   * size, completely covers the target area without stretching. The excess parts of the
   * source image are cropped.
   *
   * @param sourceWidth The width of the source image.
   * @param sourceHeight The height of the source image.
   * @param width The target width (defaults to THUMBNAIL_WIDTH).
   * @param height The target height (defaults to THUMBNAIL_HEIGHT).
   * @returns An object containing the coordinates (x, y) and dimensions (w, h) of the region to sample from the source.
   */
  static coverRect(sourceWidth: number, sourceHeight: number, width = THUMBNAIL_WIDTH, height = THUMBNAIL_HEIGHT): { x: number; y: number; w: number; h: number } {
    const scale = Math.max(width / sourceWidth, height / sourceHeight);
    const w = width / scale;
    const h = height / scale;
    return { x: (sourceWidth - w) / 2, y: (sourceHeight - h) / 2, w, h };
  }

  /**
   * Captures the current visual state of a canvas element as a JPEG Blob.
   * This function crops the canvas content to fit the thumbnail dimensions using the 'cover' logic
   * before encoding it.
   *
   * @param source The HTMLCanvasElement or OffscreenCanvas to capture.
   * @returns A Promise that resolves with a Blob containing the JPEG data, or null if the canvas has no size or the environment is not ready.
   */
  static capture(source: HTMLCanvasElement | OffscreenCanvas): Promise<Blob | null> {
    if (!source.width || !source.height || typeof document === 'undefined') return Promise.resolve(null);
    const r = ThumbnailCapture.coverRect(source.width, source.height);
    const canvas = document.createElement('canvas');
    canvas.width = THUMBNAIL_WIDTH;
    canvas.height = THUMBNAIL_HEIGHT;
    const ctx = canvas.getContext('2d');
    if (!ctx) return Promise.resolve(null);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source as CanvasImageSource, r.x, r.y, r.w, r.h, 0, 0, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT);
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  }
}

