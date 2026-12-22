import { TiffImage, TiffFiles } from 'src/editor/assets/tiff/tiff-files';
import { TiffSamples } from 'src/editor/assets/tiff/tiff-samples';

/** A one-row image, 8-bit grey unless told otherwise. */
function image(samples: number[], extra: Partial<TiffImage> = {}): TiffImage {
  const channels = extra.channels ?? 1;
  return {
    width: samples.length / channels, height: 1, channels, bits: 8, format: 'uint', color: 'grey',
    whiteIsZero: false, alpha: 'none', noData: null, samples, ...extra,
  };
}

/** The pixels of an image. */
function rgba(samples: number[], extra?: Partial<TiffImage>): number[] {
  return [...TiffSamples.toRgba8(image(samples, extra)).pixels];
}

describe('tiff-samples', () => {
  it('knows TIFF names', () => {
    expect(['a.tif', 'a.TIFF', 'a.png', 'tif'].map(TiffFiles.matches)).toEqual([true, true, false, false]);
  });

  it('makes grey, white-is-zero and 16-bit images 8-bit RGBA', () => {
    expect(rgba([0, 200])).toEqual([0, 0, 0, 255, 200, 200, 200, 255]);
    expect(rgba([0, 255], { whiteIsZero: true })).toEqual([255, 255, 255, 255, 0, 0, 0, 255]);
    expect(rgba([257 * 10, 257 * 20, 257 * 30], { channels: 3, bits: 16, color: 'rgb' })).toEqual([10, 20, 30, 255]);
  });

  it('keeps alpha, takes the premultiplication out, and ignores other extra channels', () => {
    const rgb = { channels: 4, color: 'rgb' as const };
    expect(rgba([100, 50, 0, 51], { ...rgb, alpha: 'straight' })).toEqual([100, 50, 0, 51]);
    expect(rgba([20, 10, 0, 51], { ...rgb, alpha: 'premultiplied' })).toEqual([100, 50, 0, 51]);
    expect(rgba([100, 50, 0, 51], rgb)).toEqual([100, 50, 0, 255]);
  });

  it('reads floats from 0 to 1 as they are, and stretches the others', () => {
    const float = { bits: 32, format: 'float' as const };
    expect(rgba([0.2, 0.4], float).filter((_, i) => i % 4 === 0)).toEqual([51, 102]);
    expect(rgba([100, 300], float).filter((_, i) => i % 4 === 0)).toEqual([0, 255]);
  });

  it('scales 8-bit heights and leaves missing elevations out of the range', () => {
    expect([...TiffSamples.toHeightmap(image([0, 1, 255])).data]).toEqual([0, 257, 65535]);
    const elevations = image([-9999, NaN, 100, 300], { bits: 32, format: 'float', noData: -9999 });
    expect([...TiffSamples.toHeightmap(elevations).data]).toEqual([0, 0, 0, 65535]);
    expect([...TiffSamples.toHeightmap(image([-32768, 5, 10], { bits: 16, format: 'int', noData: -32768 })).data]).toEqual([0, 0, 65535]);
  });

  it('makes a flat map from equal or missing values', () => {
    expect([...TiffSamples.toHeightmap(image([7, 7], { bits: 32, format: 'float' })).data]).toEqual([0, 0]);
    expect([...TiffSamples.toHeightmap(image([NaN, NaN], { bits: 32, format: 'float' })).data]).toEqual([0, 0]);
  });
});
