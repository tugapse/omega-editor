/**
 * Images in and out of the browser's codecs, for prop textures.
 */
import { TexturePixels } from '@editor/props/textures/texture-noise';

/** Images in and out of the browser's codecs. */
export class ImageCodec {
  /**
   * Encodes pixels as PNG.
   * @param texture RGBA pixels and their size.
   * @returns The PNG's bytes.
   */
  static async encodePng(texture: TexturePixels): Promise<Uint8Array> {
    return (await ImageCodec.encode(texture)).bytes;
  }

  /**
   * Encodes pixels as WebP, about a tenth of a PNG for a texture full of grain. Not for images with
   * transparency: the colour under it would be lost.
   * @param quality 0 to 1.
   * @returns The bytes and their type: a PNG where the browser cannot write WebP.
   */
  static encodeWebp(texture: TexturePixels, quality: number): Promise<{ bytes: Uint8Array; mime: string }> {
    return ImageCodec.encode(texture, 'image/webp', quality);
  }

  private static async encode(texture: TexturePixels, type = 'image/png', quality?: number): Promise<{ bytes: Uint8Array; mime: string }> {
    const canvas = new OffscreenCanvas(texture.width, texture.height);
    const ctx = canvas.getContext('2d')!;
    ctx.putImageData(new ImageData(new Uint8ClampedArray(texture.pixels), texture.width, texture.height), 0, 0);
    const blob = await canvas.convertToBlob({ type, quality });
    return { bytes: new Uint8Array(await blob.arrayBuffer()), mime: blob.type };
  }

  /**
   * Decodes an image file.
   * @param bytes The file's bytes (PNG, JPEG, WebP).
   * @returns The image.
   */
  static async decode(bytes: Uint8Array | Blob): Promise<ImageBitmap> {
    const blob = bytes instanceof Blob ? bytes : new Blob([bytes as Uint8Array<ArrayBuffer>]);
    return createImageBitmap(blob);
  }

  /**
   * A decoded image's RGBA pixels, scaled down when a side is larger than `max`.
   * Closes the image.
   * @param image The image.
   * @param max Largest side in pixels.
   */
  static pixels(image: ImageBitmap, max: number): TexturePixels {
    const k = Math.min(1, max / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * k));
    const height = Math.max(1, Math.round(image.height * k));
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, width, height);
    image.close();
    return { width, height, pixels: ctx.getImageData(0, 0, width, height).data };
  }

  /**
   * Pixels as ImageData (for the preview).
   * @param texture RGBA pixels and their size.
   */
  static toImageData(texture: TexturePixels): ImageData {
    return new ImageData(new Uint8ClampedArray(texture.pixels), texture.width, texture.height);
  }
}

