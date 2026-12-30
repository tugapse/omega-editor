import { PropBake } from '@editor/props/bake/prop-bake';
import { PropBaker } from '@editor/props/bake/prop-baker';
import { ImageCodec } from '@editor/props/creator/image-codec';
import { PropBinReader } from '@editor/props/format/prop-bin-reader';
import { PropDefaults } from '@editor/props/prop-defaults';
import { TexturePixels } from '@editor/props/textures/texture-noise';

describe('PropBaker', () => {
  const doc = PropDefaults.create('rock'), geometry = PropBake.geometry(doc);
  const grain = (alpha: number): TexturePixels => {
    const pixels = new Uint8ClampedArray(256 * 256 * 4);
    for (let i = 0; i < pixels.length; i += 4) pixels.set([120 + ((i * 7919) % 31), 110, 90, i % 64 ? 255 : alpha], i);
    return { width: 256, height: 256, pixels };
  };
  const bake = async (albedo: TexturePixels) => PropBinReader.read(await PropBaker.write(doc, geometry, { albedo, normal: null, cutout: false }));

  it('stores an image without holes smaller, and as it looks', async () => {
    const image = grain(255), bin = await bake(image), info = bin.header.textures.albedo!;
    expect(info.mime).toBe('image/webp');
    expect(info.length).toBeLessThan((await ImageCodec.encodePng(image)).length);
    const read = ImageCodec.pixels(await ImageCodec.decode(bin.texture('albedo')!.slice()), 256);
    expect(Math.abs(read.pixels[2] - 90)).toBeLessThan(12);
  });

  it('keeps one with holes exact', async () => {
    expect((await bake(grain(0))).header.textures.albedo!.mime).toBe('image/png');
  });
});
