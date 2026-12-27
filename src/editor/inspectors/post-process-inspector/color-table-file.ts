/** How many values of each colour the table has. */
const SIZE = 32;

/** The colour table to start from, to change in a photo editor. */
export class ColorTableFile {
  static readonly width = SIZE * SIZE;
  static readonly height = SIZE;

  /** The pixels (RGBA) of a table that changes nothing: a square of red by green for each blue. */
  static neutral(): Uint8ClampedArray<ArrayBuffer> {
    const { width, height } = ColorTableFile, pixels = new Uint8ClampedArray(width * height * 4), step = 255 / (SIZE - 1);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        pixels.set([(x % SIZE) * step, y * step, Math.floor(x / SIZE) * step, 255], (y * width + x) * 4);
    return pixels;
  }

  /** The same as a PNG, which keeps every colour. */
  static png(): Promise<Blob> {
    const canvas = document.createElement('canvas');
    canvas.width = ColorTableFile.width;
    canvas.height = ColorTableFile.height;
    canvas.getContext('2d')!.putImageData(new ImageData(ColorTableFile.neutral(), canvas.width, canvas.height), 0, 0);
    return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The table could not be made.'))), 'image/png'));
  }
}
