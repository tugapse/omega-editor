/** A decoded TIFF page: its samples as stored, and what is needed to read them. */
export interface TiffImage {
  width: number;
  height: number;
  /** Samples per pixel in `samples`. */
  channels: number;
  /** Bits of each sample. */
  bits: number;
  format: 'uint' | 'int' | 'float';
  /** Grey images are 1 channel, RGB ones 3, plus any extra. */
  color: 'grey' | 'rgb';
  /** Grey images where 0 is white. */
  whiteIsZero: boolean;
  /** The channel after the colours: straight or premultiplied alpha, or 'none' (absent or something else). */
  alpha: 'none' | 'straight' | 'premultiplied';
  /** The value that marks missing pixels (GDAL's nodata, in elevation maps). */
  noData: number | null;
  /** Row by row, the channels of each pixel together. */
  samples: ArrayLike<number>;
}

/** Recognises TIFF files. */
export class TiffFiles {
  /** Whether a file name is a TIFF's. */
  static matches(name: string): boolean {
    return /\.tiff?$/i.test(name);
  }
}

