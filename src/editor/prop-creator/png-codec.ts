/**
 * PNG in and out of the browser's image codecs, for prop albedos.
 */
import { TexturePixels } from '@editor/scene/props/textures/texture-noise';

/**
 * Encodes pixels as PNG.
 * @param texture RGBA pixels and their size.
 * @returns The PNG's bytes.
 */
export async function encodePng(texture: TexturePixels): Promise<Uint8Array> {
  const canvas = new OffscreenCanvas(texture.width, texture.height);
  const ctx = canvas.getContext('2d')!;
  ctx.putImageData(new ImageData(new Uint8ClampedArray(texture.pixels), texture.width, texture.height), 0, 0);
  const blob = await canvas.convertToBlob({ type: 'image/png' });
  return new Uint8Array(await blob.arrayBuffer());
}

/**
 * Decodes an image file.
 * @param bytes The file's bytes (PNG, JPEG, WebP).
 * @returns The image.
 */
export async function decodeImage(bytes: Uint8Array | Blob): Promise<ImageBitmap> {
  const blob = bytes instanceof Blob ? bytes : new Blob([bytes as Uint8Array<ArrayBuffer>]);
  return createImageBitmap(blob);
}

/**
 * Pixels as ImageData (for the preview).
 * @param texture RGBA pixels and their size.
 */
export function toImageData(texture: TexturePixels): ImageData {
  return new ImageData(new Uint8ClampedArray(texture.pixels), texture.width, texture.height);
}
