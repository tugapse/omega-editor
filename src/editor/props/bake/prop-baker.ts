import { ImageCodec } from '@editor/props/creator/image-codec';
import { PropBinWriter } from '@editor/props/format/prop-bin-writer';
import { PropGenerators } from '@editor/props/generators/prop-generators';
import { PropDocument } from '@editor/props/prop-types';
import { PropTextures, TextureComposer } from '@editor/props/textures/texture-composer';
import { TexturePixels } from '@editor/props/textures/texture-noise';
import { BakedGeometry, PropBake } from './prop-bake';

/** Makes the bytes of a .prop.bin. */
export class PropBaker {
  /** From its shapes and its textures. */
  static async write(doc: PropDocument, geometry: BakedGeometry, { albedo, normal, cutout }: PropTextures): Promise<Uint8Array> {
    const [color, relief] = await Promise.all([PropBaker.encoded(albedo), normal ? PropBaker.encoded(normal) : undefined]);
    return PropBinWriter.write(PropBake.binInput(doc, geometry, { albedo: color, normal: relief, cutout }));
  }

  /** From its recipe alone: a generated prop without models or images of the project. */
  static generated(doc: PropDocument): Promise<Uint8Array> {
    const generator = PropGenerators.get(doc.generator), sources = new Map();
    return PropBaker.write(doc, PropBake.geometry(doc), TextureComposer.compose(
      () => generator.texture(doc.recipe as never, doc.seed, sources), generator.parts(doc.recipe as never, sources), doc.material, new Map(),
      generator.relief && (() => generator.relief!(doc.recipe as never, doc.seed)),
    ));
  }

  /** Pixels as the bake stores them. */
  private static async encoded(pixels: TexturePixels) {
    return { bytes: await ImageCodec.encodePng(pixels), width: pixels.width, height: pixels.height };
  }
}
