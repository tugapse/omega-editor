import { ImageCodec } from '@editor/props/creator/image-codec';
import { TiffDecoder } from './tiff-decoder';
import { TiffSamples } from './tiff-samples';

/** The conversion under way: one at a time, as a large image takes a lot of memory. */
let queue: Promise<unknown> = Promise.resolve();

/** Converts TIFF files to PNG. */
export class TiffConverter {
  /**
   * The name a TIFF gets as a PNG.
   * @param name The TIFF's name.
   * @returns The same name ending in .png.
   */
  static pngName(name: string): string {
    return name.replace(/\.tiff?$/i, '.png');
  }

  /**
   * Converts a TIFF into an 8-bit PNG, which browsers and the engine read.
   * @param file The TIFF.
   * @returns The PNG.
   * @throws If the TIFF cannot be read.
   */
  static toPng(file: File): Promise<File> {
    const result = queue.then(() => TiffConverter.convert(file));
    queue = result.catch(() => undefined);
    return result;
  }

  /**
   * Does a conversion.
   * @param file The TIFF.
   * @returns The PNG.
   */
  private static async convert(file: File): Promise<File> {
    const png = await ImageCodec.encodePng(TiffSamples.toRgba8(await TiffDecoder.decode(await file.arrayBuffer())));
    return new File([png as Uint8Array<ArrayBuffer>], TiffConverter.pngName(file.name), { type: 'image/png' });
  }
}

