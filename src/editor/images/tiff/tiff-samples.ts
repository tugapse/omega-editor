/**
 * A TIFF's samples as 8-bit pixels (textures) or 16-bit heights (terrains).
 */
import { Heightmap } from 'omega-game-engine';
import { TexturePixels } from '@editor/scene/props/textures/texture-noise';
import { TiffImage } from './tiff-image';

/** A span of sample values. */
interface Range {
  min: number;
  max: number;
}

/** Turns a TIFF's samples into pixels or heights. */
export class TiffSamples {
  /**
   * An image as 8-bit RGBA pixels.
   * @param image The image.
   * @returns The pixels; missing values are black.
   */
  static toRgba8(image: TiffImage): TexturePixels {
    const { samples, channels, noData } = image;
    const colors = image.color === 'rgb' ? 3 : 1;
    const { min, max } = TiffSamples.colorRange(image, colors);
    const scale = 1 / (max - min || 1);
    const alphaMax = image.format === 'float' ? 1 : 2 ** (image.format === 'int' ? image.bits - 1 : image.bits) - 1;
    const hasAlpha = image.alpha !== 'none' && channels > colors;
    const count = image.width * image.height;
    const pixels = new Uint8ClampedArray(count * 4);
    for (let p = 0; p < count; p++) {
      const from = p * channels;
      const alpha = hasAlpha ? Math.min(1, Math.max(0, samples[from + colors] / alphaMax)) : 1;
      const unmultiply = image.alpha === 'premultiplied' && alpha > 0 ? 1 / alpha : 1;
      for (let c = 0; c < 3; c++) {
        const sample = samples[from + (colors === 3 ? c : 0)];
        let v = TiffSamples.isValue(sample, noData) ? (sample - min) * scale * unmultiply : 0;
        if (image.whiteIsZero) v = 1 - v;
        pixels[p * 4 + c] = v * 255;
      }
      pixels[p * 4 + 3] = alpha * 255;
    }
    return { width: image.width, height: image.height, pixels };
  }

  /**
   * An image's first channel as heights. 8 and 16-bit maps keep their values;
   * others (floats, signed or 32-bit elevations) are stretched from the lowest
   * to the highest, and missing values become the lowest.
   * @param image The image.
   * @returns The heightmap.
   */
  static toHeightmap(image: TiffImage): Heightmap {
    const { samples, channels, noData } = image;
    const plain = image.format === 'uint' && image.bits <= 16 && noData === null;
    const { min, max } = plain ? { min: 0, max: 2 ** image.bits - 1 } : TiffSamples.valueRange(image, 1);
    const scale = 65535 / (max - min || 1);
    const data = new Uint16Array(image.width * image.height);
    for (let p = 0; p < data.length; p++) {
      const sample = samples[p * channels];
      const v = TiffSamples.isValue(sample, noData) ? Math.round((sample - min) * scale) : 0;
      data[p] = image.whiteIsZero ? 65535 - v : v;
    }
    return { width: image.width, height: image.height, data };
  }

  /**
   * Whether a sample holds a value: not NaN, infinite or the nodata mark.
   * @param v The sample.
   * @param noData The image's nodata value.
   */
  private static isValue(v: number, noData: number | null): boolean {
    return Number.isFinite(v) && v !== noData;
  }

  /**
   * The lowest and highest values of the first channels.
   * @param image The image.
   * @param channels How many channels count.
   * @returns The range; 0 to 1 when there are no values.
   */
  private static valueRange(image: TiffImage, channels: number): Range {
    let min = Infinity;
    let max = -Infinity;
    for (let i = 0; i < image.samples.length; i += image.channels) {
      for (let c = 0; c < channels; c++) {
        const v = image.samples[i + c];
        if (!TiffSamples.isValue(v, image.noData)) continue;
        if (v < min) min = v;
        if (v > max) max = v;
      }
    }
    return min <= max ? { min, max } : { min: 0, max: 1 };
  }

  /**
   * The samples that become black and white in a texture: the type's full range
   * for whole numbers up to 16 bits, 0 to 1 for floats within it. Anything else
   * (elevations, HDR) is stretched over the values it has.
   * @param image The image.
   * @param channels How many channels are colour.
   * @returns The range.
   */
  private static colorRange(image: TiffImage, channels: number): Range {
    if (image.format === 'uint' && image.bits <= 16) return { min: 0, max: 2 ** image.bits - 1 };
    const range = TiffSamples.valueRange(image, channels);
    return image.format === 'float' && range.min >= 0 && range.max <= 1 ? { min: 0, max: 1 } : range;
  }
}

