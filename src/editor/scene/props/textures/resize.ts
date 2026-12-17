/**
 * Scaling pixels up and down. Pure.
 */
import { TexturePixels } from './texture-noise';

/** Scales pixels to another size. */
export class PixelResizer {
  /**
   * An image at another size: halved by averaging while it is more than twice too
   * big (so small copies do not sparkle), then bilinear.
   * @param src The pixels.
   * @param width New width.
   * @param height New height.
   * @returns The same image when the size is right already.
   */
  static fit(src: TexturePixels, width: number, height: number): TexturePixels {
    let at = src;
    while (at.width >= width * 2 || at.height >= height * 2) {
      at = PixelResizer.halve(at, at.width >= width * 2 && at.width > 1 ? 2 : 1, at.height >= height * 2 && at.height > 1 ? 2 : 1);
    }
    return PixelResizer.bilinear(at, width, height);
  }

  /** Averages blocks of `fx` × `fy` texels. */
  private static halve(src: TexturePixels, fx: number, fy: number): TexturePixels {
    const width = Math.floor(src.width / fx), height = Math.floor(src.height / fy);
    const pixels = new Uint8ClampedArray(width * height * 4);
    const n = fx * fy;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const o = (y * width + x) * 4;
        for (let c = 0; c < 4; c++) {
          let sum = 0;
          for (let j = 0; j < fy; j++) for (let i = 0; i < fx; i++) sum += src.pixels[((y * fy + j) * src.width + x * fx + i) * 4 + c];
          pixels[o + c] = sum / n;
        }
      }
    }
    return { width, height, pixels };
  }

  private static bilinear(src: TexturePixels, width: number, height: number): TexturePixels {
    if (src.width === width && src.height === height) return src;
    const out = new Uint8ClampedArray(width * height * 4), from = src.pixels;
    const sx = src.width / width, sy = src.height / height;
    for (let y = 0; y < height; y++) {
      const fy = Math.min(Math.max((y + 0.5) * sy - 0.5, 0), src.height - 1);
      const y0 = Math.floor(fy), y1 = Math.min(y0 + 1, src.height - 1), ty = fy - y0;
      for (let x = 0; x < width; x++) {
        const fx = Math.min(Math.max((x + 0.5) * sx - 0.5, 0), src.width - 1);
        const x0 = Math.floor(fx), x1 = Math.min(x0 + 1, src.width - 1), tx = fx - x0;
        const a = (y0 * src.width + x0) * 4, b = (y0 * src.width + x1) * 4, c = (y1 * src.width + x0) * 4, d = (y1 * src.width + x1) * 4;
        const o = (y * width + x) * 4;
        for (let k = 0; k < 4; k++) {
          out[o + k] = (from[a + k] * (1 - tx) + from[b + k] * tx) * (1 - ty) + (from[c + k] * (1 - tx) + from[d + k] * tx) * ty;
        }
      }
    }
    return { width, height, pixels: out };
  }
}

