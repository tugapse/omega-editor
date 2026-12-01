/** Size of the pictures taken of scenes and prefabs (16:9). */
export const THUMBNAIL_WIDTH = 480;
export const THUMBNAIL_HEIGHT = 270;

/** The part of a w×h source that fills a W×H picture without stretching (centred, the rest cut off). */
export function coverRect(sourceWidth: number, sourceHeight: number, width = THUMBNAIL_WIDTH, height = THUMBNAIL_HEIGHT): { x: number; y: number; w: number; h: number } {
  const scale = Math.max(width / sourceWidth, height / sourceHeight);
  const w = width / scale;
  const h = height / scale;
  return { x: (sourceWidth - w) / 2, y: (sourceHeight - h) / 2, w, h };
}

/**
 * A JPEG of what the canvas shows. Call it right after the frame was drawn
 * (same task): a WebGL canvas without preserveDrawingBuffer is cleared once
 * the browser has shown it. The pixels are copied at once; only the encoding
 * is asynchronous. Null when the canvas has no size.
 */
export function captureCanvas(source: HTMLCanvasElement | OffscreenCanvas): Promise<Blob | null> {
  if (!source.width || !source.height || typeof document === 'undefined') return Promise.resolve(null);
  const r = coverRect(source.width, source.height);
  const canvas = document.createElement('canvas');
  canvas.width = THUMBNAIL_WIDTH;
  canvas.height = THUMBNAIL_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source as CanvasImageSource, r.x, r.y, r.w, r.h, 0, 0, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
}
