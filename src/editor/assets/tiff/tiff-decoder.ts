/**
 * Decodes TIFF files, which browsers do not open. The decoder (geotiff) is a
 * chunk of its own, loaded with the first TIFF.
 */
import type { GeoTIFF, GeoTIFFImage } from 'geotiff';
import { TiffImage } from './tiff-files';
import { TiffPredictor } from './tiff-predictor';

/** Largest image decoded, in pixels: a 32-bit one this big takes 512 MB for each channel. */
const MAX_PIXELS = 16384 * 8192;

/** Values of the PhotometricInterpretation tag. */
const enum Photometric { WhiteIsZero = 0, BlackIsZero = 1, Rgb = 2 }

/** Sample formats of the SampleFormat tag. */
const FORMATS: Record<number, TiffImage['format']> = { 1: 'uint', 2: 'int', 3: 'float' };

/** Decodes TIFF files. */
export class TiffDecoder {
  /**
   * Decodes a TIFF's first full-size page.
   * @param bytes The file.
   * @returns The page.
   * @throws If it is damaged, too large or of a kind that is not supported.
   */
  static async decode(bytes: ArrayBuffer): Promise<TiffImage> {
    const { fromArrayBuffer } = await import('geotiff');
    const page = await TiffDecoder.mainPage(await fromArrayBuffer(bytes));
    const width = page.getWidth();
    const height = page.getHeight();
    if (width * height > MAX_PIXELS) throw new Error(`The TIFF is too large (${width} × ${height}).`);

    const photometric = page.fileDirectory.getValue('PhotometricInterpretation') ?? Photometric.BlackIsZero;
    const bits = page.getBitsPerSample();
    const format = FORMATS[page.getSampleFormat()];
    if (!format) throw new Error(`TIFF sample format ${page.getSampleFormat()} is not supported.`);
    const size = { width, height, noData: page.getGDALNoData(), whiteIsZero: photometric === Photometric.WhiteIsZero };

    if (photometric > Photometric.Rgb) {
      // Palettes, CMYK, YCbCr and Lab: the library turns them into 8-bit RGB.
      if (bits > 8) throw new Error(`${bits}-bit TIFFs with colour space ${photometric} are not supported.`);
      const samples = await page.readRGB({ interleave: true });
      return { ...size, channels: 3, bits: 8, format: 'uint', color: 'rgb', alpha: 'none', samples };
    }
    const channels = page.getSamplesPerPixel();
    const samples = await page.readRasters({ interleave: true });
    await TiffDecoder.repairPredictor(page, samples, width, channels, bits);
    const color = photometric === Photometric.Rgb && channels >= 3 ? 'rgb' : 'grey';
    return { ...size, channels, bits, format, color, alpha: TiffDecoder.alpha(page), samples };
  }

  /**
   * The first page that is not a reduced copy of another (thumbnails, overviews).
   * @param tiff The file.
   * @returns The page.
   */
  private static async mainPage(tiff: GeoTIFF): Promise<GeoTIFFImage> {
    const count = await tiff.getImageCount();
    for (let i = 0; i < count; i++) {
      const page = await tiff.getImage(i);
      if (!((page.fileDirectory.getValue('NewSubfileType') ?? 0) & 1)) return page;
    }
    return tiff.getImage(0);
  }

  /**
   * What the channel after the colours is. Photoshop's saved selections are
   * extra channels too, marked as unspecified: those are not transparency.
   * @param page The page.
   * @returns The kind of alpha.
   */
  private static alpha(page: GeoTIFFImage): TiffImage['alpha'] {
    const extra = page.fileDirectory.getValue('ExtraSamples')?.[0];
    return extra === 1 ? 'premultiplied' : extra === 2 ? 'straight' : 'none';
  }

  /**
   * The library adds up big-endian files' horizontal differences in the wrong
   * byte order (Photoshop writes such files with "Macintosh" order and LZW).
   * @param page The page.
   * @param samples Its samples, repaired in place.
   * @param width The page's width.
   * @param channels Samples per pixel.
   * @param bits Bits per sample.
   */
  private static async repairPredictor(page: GeoTIFFImage, samples: ArrayLike<number>, width: number, channels: number, bits: number): Promise<void> {
    if (page.littleEndian || bits <= 8 || (await page.fileDirectory.loadValue('Predictor')) !== 2) return;
    if (!(samples instanceof Uint16Array || samples instanceof Int16Array)) throw new Error(`Big-endian ${bits}-bit TIFFs with a predictor are not supported.`);
    TiffPredictor.undo(new Uint16Array(samples.buffer, samples.byteOffset, samples.length), width, channels, page.getTileWidth());
  }
}

