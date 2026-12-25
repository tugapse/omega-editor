import { AssetTree } from '../explorer/asset-tree';
import { FileEntry } from '../explorer/asset-paths';

const WIDTH = 320;
const HEIGHT = 180;
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

/** The kinds that tell the most about a package first. */
const ORDER = ['prefab', 'scene', 'shadergraph', 'image'];

/** The picture a package shows in the library: one of its files. */
export class PackagePicture {
  /**
   * The file to make the picture from, or null when none can be seen.
   * @param files The package's files, the chosen ones first.
   */
  static source(files: readonly FileEntry[]): FileEntry | null {
    const visible = files.filter((f) => (f.type === 'image' ? f.size <= MAX_IMAGE_BYTES && !/\.hdr$/i.test(f.name) : !!f.thumbnailAt && AssetTree.hasPicture(f)));
    return ORDER.map((type) => visible.find((f) => f.type === type)).find(Boolean) ?? null;
  }

  /**
   * Draws an image over the whole picture, cut where it does not fit.
   * @param image The image's bytes.
   */
  static async draw(image: Blob): Promise<Blob | null> {
    const bitmap = await createImageBitmap(image);
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const scale = Math.max(WIDTH / bitmap.width, HEIGHT / bitmap.height);
    const [w, h] = [bitmap.width * scale, bitmap.height * scale];
    const context = canvas.getContext('2d')!;
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, (WIDTH - w) / 2, (HEIGHT - h) / 2, w, h);
    bitmap.close();
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85));
  }
}
