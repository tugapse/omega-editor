/** Where an image sits in a box: its scale (screen pixels per image pixel) and its top-left corner, in box pixels. */
export interface ImageView {
  scale: number;
  x: number;
  y: number;
}

/** Width and height, in pixels. */
export interface Size {
  width: number;
  height: number;
}

/** Pure maths of a zoomable, movable image in a box (no DOM). */
export class ImageViews {
  /** The closest and farthest zoom. */
  static readonly MIN_SCALE = 0.05;
  static readonly MAX_SCALE = 64;
  /** The zoom steps the buttons and keys go through. */
  static readonly STEPS = [0.05, 0.1, 0.25, 0.5, 1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64];
  /** Room left around a fitted image, in pixels. */
  static readonly MARGIN = 16;

  /** The whole image, as large as fits in the box: small images grow, by whole steps when they grow. */
  static fit(image: Size, box: Size): ImageView {
    const room = (n: number) => Math.max(1, n - 2 * ImageViews.MARGIN);
    let scale = Math.min(room(box.width) / image.width, room(box.height) / image.height);
    // Pixel art stays sharp at whole sizes.
    if (scale > 1) scale = Math.floor(scale);
    return ImageViews.centred(image, box, ImageViews.clamp(scale));
  }

  /** The image at the given scale, in the middle of the box. */
  static centred(image: Size, box: Size, scale: number): ImageView {
    return { scale, x: (box.width - image.width * scale) / 2, y: (box.height - image.height * scale) / 2 };
  }

  /** Zooms to `scale`, keeping the image point under (px, py) — box pixels — where it is. */
  static zoomAt(view: ImageView, scale: number, px: number, py: number): ImageView {
    const next = ImageViews.clamp(scale);
    const k = next / view.scale;
    return { scale: next, x: px - (px - view.x) * k, y: py - (py - view.y) * k };
  }

  /** The next zoom step in (direction 1) or out (−1) from `scale`. */
  static step(scale: number, direction: 1 | -1): number {
    const steps = ImageViews.STEPS;
    if (direction > 0) return steps.find((s) => s > scale * 1.001) ?? steps[steps.length - 1];
    return [...steps].reverse().find((s) => s < scale / 1.001) ?? steps[0];
  }

  /** The scale a wheel turn of `deltaY` (pixels, down is positive) gives: smooth, about ×1.2 a notch. */
  static wheel(scale: number, deltaY: number): number {
    return ImageViews.clamp(scale * Math.pow(1.2, -deltaY / 100));
  }

  /** Moved by (dx, dy) box pixels. */
  static pan(view: ImageView, dx: number, dy: number): ImageView {
    return { ...view, x: view.x + dx, y: view.y + dy };
  }

  /** The scale as a percentage for people. */
  static percent(scale: number): string {
    return `${Math.round(scale * 100)}%`;
  }

  private static clamp(scale: number): number {
    return Math.min(ImageViews.MAX_SCALE, Math.max(ImageViews.MIN_SCALE, scale));
  }
}
