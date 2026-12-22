import { TiffDecoder } from 'src/editor/assets/tiff/tiff-decoder';
import { TiffSamples } from 'src/editor/assets/tiff/tiff-samples';
import { TiffConverter } from 'src/editor/assets/tiff/tiff-converter';

/** 8 × 4, RGB of 16 bits, big-endian, LZW with a horizontal predictor: red is 3x, green 6y and blue 2(x + y), in 8 bits. */
const MAC_LZW =
  'TU0AKgAAAEyAACBQMBgOBAIBQWDwmDACEQqHQyFxCHw2EQIDAaKxOLRKIxSPRuPx2BAwGAQCSCVR2VxyXRGBBIJRmWyOXyKcSEBQEAAQAQAAAwAAAAEACAAAAQEAAwAAAAEABAAAAQIAAwAAAAMAAAESAQMAAwAAAAEABQAAAQYAAwAAAAEAAgAAAQoAAwAAAAEAAQAAAREABAAAAAEAAAAIARIAAwAAAAEAAQAAARUAAwAAAAEAAwAAARYAAwAAAAEABAAAARcABAAAAAEAAABEARwAAwAAAAEAAQAAASkAAwAAAAIAAAABAT0AAwAAAAEAAgAAAT4ABQAAAAIAAAFIAT8ABQAAAAYAAAEYAAAAAAAQABAAEABR64UAgAAAAKj1wwIAAAAATMzNAQAAAABMzM0AgAAAAEzMzQIAAAAA9cKPEAAAAACgGjcCAAAAAAqHKwAgAAA=';

/** A file's bytes from base64. */
function bytes(base64: string): ArrayBuffer {
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)).buffer;
}

/** Writes a one-channel uncompressed TIFF. */
function greyTiff(width: number, values: number[], kind: 'u16' | 'f32', littleEndian: boolean): ArrayBuffer {
  const size = kind === 'u16' ? 2 : 4;
  const tags: [number, number, number][] = [
    [256, 4, width], [257, 4, values.length / width], [258, 3, size * 8], [259, 3, 1], [262, 3, 1], [273, 4, 0],
    [277, 3, 1], [278, 4, values.length / width], [279, 4, values.length * size], [339, 3, kind === 'f32' ? 3 : 1],
  ];
  const at = 8 + 2 + tags.length * 12 + 4;
  const view = new DataView(new ArrayBuffer(at + values.length * size));
  view.setUint16(0, littleEndian ? 0x4949 : 0x4d4d);
  view.setUint16(2, 42, littleEndian);
  view.setUint32(4, 8, littleEndian);
  view.setUint16(8, tags.length, littleEndian);
  tags.forEach(([tag, type, value], i) => {
    const o = 10 + i * 12;
    view.setUint16(o, tag, littleEndian);
    view.setUint16(o + 2, type, littleEndian);
    view.setUint32(o + 4, 1, littleEndian);
    if (type === 3) view.setUint16(o + 8, value, littleEndian);
    else view.setUint32(o + 8, tag === 273 ? at : value, littleEndian);
  });
  values.forEach((v, i) => (kind === 'u16' ? view.setUint16(at + i * 2, v, littleEndian) : view.setFloat32(at + i * 4, v, littleEndian)));
  return view.buffer;
}

describe('tiff-decoder', () => {
  it('reads 16-bit heights exactly, in both byte orders', async () => {
    for (const littleEndian of [true, false]) {
      const map = TiffSamples.toHeightmap(await TiffDecoder.decode(greyTiff(2, [0, 1, 40001, 65535], 'u16', littleEndian)));
      expect([map.width, map.height]).toEqual([2, 2]);
      expect([...map.data]).toEqual([0, 1, 40001, 65535]);
    }
  });

  it('reads float elevations', async () => {
    const image = await TiffDecoder.decode(greyTiff(3, [-10, 0, 10], 'f32', true));
    expect([image.format, image.bits]).toEqual(['float', 32]);
    expect([...TiffSamples.toHeightmap(image).data]).toEqual([0, 32768, 65535]);
  });

  it('reads big-endian 16-bit colour with a predictor', async () => {
    const { pixels } = TiffSamples.toRgba8(await TiffDecoder.decode(bytes(MAC_LZW)));
    for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) {
      const at = (y * 8 + x) * 4;
      expect([...pixels.slice(at, at + 4)]).toEqual([3 * x, 6 * y, 2 * (x + y), 255]);
    }
  });

  it('converts to PNG, and a broken file does not stop the next', async () => {
    const broken = TiffConverter.toPng(new File(['not a tiff'], 'bad.tif'));
    const good = TiffConverter.toPng(new File([bytes(MAC_LZW)], 'Rock.TIFF'));
    await expectAsync(broken).toBeRejected();
    const png = await good;
    expect([png.name, png.type]).toEqual(['Rock.png', 'image/png']);
    const bitmap = await createImageBitmap(png);
    expect([bitmap.width, bitmap.height]).toEqual([8, 4]);
  });

  it('names the PNG after the TIFF', () => {
    expect(TiffConverter.pngName('a.tif')).toBe('a.png');
    expect(TiffConverter.pngName('a.tif.tiff')).toBe('a.tif.png');
  });
});
