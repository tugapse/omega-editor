import { ImageCodec } from '@editor/props/creator/image-codec';
import { PropBinWriter } from '@editor/props/format/prop-bin-writer';
import { PropGenerators } from '@editor/props/generators/prop-generators';
import { PropDocument } from '@editor/props/prop-types';
import { PropTextures, TextureComposer } from '@editor/props/textures/texture-composer';
import { TexturePixels } from '@editor/props/textures/texture-noise';
import { BakedGeometry, PropBake } from './prop-bake';

/** Qualities of the images without holes: a relief shows its faults more. */
const COLOR_QUALITY = 0.9, RELIEF_QUALITY = 0.95;
/** Images with fewer texels are light as they are. */
const SMALL = 256 * 256;

/** Makes the bytes of a .prop.bin. */
export class PropBaker {
  /** From its shapes and its textures. */
  static async write(doc: PropDocument, geometry: BakedGeometry, { albedo, normal, cutout }: PropTextures): Promise<Uint8Array> {
    const [color, relief] = await Promise.all([PropBaker.encoded(albedo, COLOR_QUALITY), normal ? PropBaker.encoded(normal, RELIEF_QUALITY) : undefined]);
    return PropBinWriter.write(PropBake.binInput(doc, geometry, { albedo: color, normal: relief, cutout }));
  }

  /** From its recipe alone: a generated prop without models or images of the project. */
  static generated(doc: PropDocument): Promise<Uint8Array> {
    const generator = PropGenerators.get(doc.generator), sources = new Map(), request = PropBake.textureRequest(doc);
    return PropBaker.write(doc, PropBake.geometry(doc), TextureComposer.compose(
      () => generator.texture(doc.recipe as never, doc.seed, sources, request), generator.parts(doc.recipe as never, sources), doc.material, new Map(),
      generator.relief && (() => generator.relief!(doc.recipe as never, doc.seed, request)),
    ));
  }

  /** Pixels as the bake stores them: exact when they have holes, such as leaves. */
  private static async encoded(pixels: TexturePixels, quality: number) {
    const { width, height } = pixels;
    if (width * height < SMALL || !PropBaker.isOpaque(pixels)) return { bytes: await ImageCodec.encodePng(pixels), width, height };
    return { ...(await ImageCodec.encodeWebp(pixels, quality)), width, height };
  }

  private static isOpaque({ pixels }: TexturePixels): boolean {
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 255) return false;
    return true;
  }
}
