import { decodeTiff } from './tiff-decoder';
import { toRgba8 } from './tiff-samples';
import { ImageCodec } from '@editor/prop-creator/png-codec';

/** The conversion under way: one at a time, as a large image takes a lot of memory. */
let queue: Promise<unknown> = Promise.resolve();

/**
 * The name a TIFF gets as a PNG.
 * @param name The TIFF's name.
 * @returns The same name ending in .png.
 */
export function pngName(name: string): string {
  return name.replace(/\.tiff?$/i, '.png');
}

/**
 * Converts a TIFF into an 8-bit PNG, which browsers and the engine read.
 * @param file The TIFF.
 * @returns The PNG.
 * @throws If the TIFF cannot be read.
 */
export function tiffToPng(file: File): Promise<File> {
  const result = queue.then(() => convert(file));
  queue = result.catch(() => undefined);
  return result;
}

/**
 * Does a conversion.
 * @param file The TIFF.
 * @returns The PNG.
 */
async function convert(file: File): Promise<File> {
  const png = await ImageCodec.encodePng(toRgba8(await decodeTiff(await file.arrayBuffer())));
  return new File([png as Uint8Array<ArrayBuffer>], pngName(file.name), { type: 'image/png' });
}
