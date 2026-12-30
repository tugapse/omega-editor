/**
 * A prop's final textures: the generated atlas with the images given to its
 * parts drawn over their places, and a normal map atlas with the same layout
 * when some part has one. Pure.
 */
import { PartTextures, PropMaterial, WHOLE_PART } from '../prop-types';
import { ImagePixels, TexturePart } from './texture-parts';
import { TexturePixels } from './texture-noise';
import { PixelResizer } from './pixel-resizer';

/** Largest side of a baked texture. */
export const TEXTURE_MAX = 2048;
/** Texels with less alpha count as holes. */
const HOLE_ALPHA = 128;

/** The textures of a prop. */
export interface PropTextures {
  albedo: TexturePixels;
  /** Tangent space, green up; null when no part has a normal map. */
  normal: TexturePixels | null;
  /** An image given to a part that can have holes has some. */
  cutout: boolean;
}

/** A rectangle in pixels. */
interface PixelRect { x: number; y: number; w: number; h: number }

/** Composes a prop's textures: the generated atlas with the images given to its parts. */
export class TextureComposer {
  /**
   * Composes a prop's textures.
   * @param generated Makes the generated atlas (not asked for when one image covers the prop).
   * @param parts The generator's parts.
   * @param material What the document gives them.
   * @param images The decoded images; parts whose images are missing stay generated.
   * @param relief Makes the normal map of the generated atlas, when it has one.
   * @returns The textures.
   */
  static compose(generated: () => TexturePixels, parts: readonly TexturePart[], material: PropMaterial, images: ImagePixels, relief?: () => TexturePixels): PropTextures {
    const whole = material.parts[WHOLE_PART];
    const cover = whole?.albedo ? images.get(whole.albedo) : undefined;
    if (cover) return TextureComposer.whole(cover, whole, images);

    const base = generated();
    const given = parts
      .map((part) => ({ part, set: material.parts[part.id] }))
      .filter((g) => !!g.set)
      .map((g) => ({ ...g, albedo: TextureComposer.image(images, g.set.albedo), normal: TextureComposer.image(images, g.set.normal), repeat: TextureComposer.repeat(g.part, g.set) }))
      .filter((g) => g.albedo || g.normal);
    const own = given.some((g) => g.part.relief) ? null : (relief?.() ?? null);
    if (!given.length) return { albedo: base, normal: own, cutout: false };

    // Enlarged (by a power of two) until the parts with images have the room they need.
    let k = 1;
    for (const g of given) {
      const tall = (g.part.rect[3] - g.part.rect[1]) * base.height;
      const need = Math.max(...[g.albedo, g.normal].map((i) => (i ? Math.max(i.width, i.height) * g.repeat : 0)));
      k = Math.max(k, 2 ** Math.ceil(Math.log2(Math.min(need, material.size) / tall)));
    }
    while (k > 1 && Math.max(base.width, base.height) * k > TEXTURE_MAX) k /= 2;
    const width = base.width * k, height = base.height * k;
    const albedo: TexturePixels = k === 1 ? { ...base, pixels: base.pixels.slice() } : PixelResizer.fit(base, width, height);
    const normal = given.some((g) => g.normal) ? (own ? TextureComposer.copy(PixelResizer.fit(own, width, height)) : TextureComposer.flatNormal(width, height)) : own;

    let cutout = false;
    for (const g of given) {
      const rect = TextureComposer.pixelRect(g.part, width, height);
      if (g.albedo) {
        TextureComposer.drawAlbedo(albedo, rect, g.albedo, g.part, g.repeat);
        cutout ||= g.part.holes && TextureComposer.hasHoles(g.albedo);
      }
      if (g.normal && normal) TextureComposer.drawNormal(normal, rect, g.normal, g.part, g.repeat, g.set);
    }
    return { albedo, normal, cutout };
  }

  /** How many times a part's images repeat. */
  static repeat(part: TexturePart, set: PartTextures | undefined): number {
    if (part.repeat === 'none') return 1;
    return Math.min(Math.max(Math.round(set?.repeat ?? part.defaultRepeat), 1), 8);
  }

  private static image(images: ImagePixels, ref: string | undefined): TexturePixels | undefined {
    return (ref ? images.get(ref) : undefined);
  }

  /** One image over everything, as it is. */
  private static whole(cover: TexturePixels, set: PartTextures, images: ImagePixels): PropTextures {
    const map = TextureComposer.image(images, set.normal);
    let normal: TexturePixels | null = null;
    if (map) {
      normal = TextureComposer.flatNormal(map.width, map.height);
      TextureComposer.drawNormal(normal, { x: 0, y: 0, w: map.width, h: map.height }, map, { repeat: 'none', upright: false }, 1, set);
    }
    return { albedo: cover, normal, cutout: TextureComposer.hasHoles(cover) };
  }

  private static copy(p: TexturePixels): TexturePixels {
    return { ...p, pixels: p.pixels.slice() };
  }

  private static hasHoles(src: TexturePixels): boolean {
    for (let i = 3; i < src.pixels.length; i += 4) if (src.pixels[i] < HOLE_ALPHA) return true;
    return false;
  }

  private static flatNormal(width: number, height: number): TexturePixels {
    const pixels = new Uint8ClampedArray(width * height * 4);
    new Uint32Array(pixels.buffer).fill(0xffff8080);
    return { width, height, pixels };
  }

  private static pixelRect(part: TexturePart, width: number, height: number): PixelRect {
    const x = Math.round(part.rect[0] * width), y = Math.round(part.rect[1] * height);
    return { x, y, w: Math.round(part.rect[2] * width) - x, h: Math.round(part.rect[3] * height) - y };
  }

  private static fitted(src: TexturePixels, width: number, height: number): TexturePixels {
    const last = lastFit.get(src);
    if (last?.width === width && last.height === height) return last;
    const made = PixelResizer.fit(src, width, height);
    lastFit.set(src, made);
    return made;
  }

  /** Calls `put` for every texel of a rectangle with the image's texel there (byte offsets). */
  private static fill(
    out: TexturePixels, rect: PixelRect, src: TexturePixels, part: Pick<TexturePart, 'repeat' | 'upright' | 'gutter' | 'across'>, repeat: number,
    put: (o: number, s: number, from: Uint8ClampedArray) => void,
  ): void {
    const times = part.repeat === 'none' ? 1 : repeat;
    const gutter = Math.round(rect.w * (part.gutter ?? 0));
    const tile = TextureComposer.fitted(src, Math.max(1, Math.round((rect.w - 2 * gutter) / times / (part.across ?? 1))), Math.max(1, Math.round(rect.h / times)));
    for (let y = 0; y < rect.h; y++) {
      const up = part.upright ? rect.h - 1 - y : y;
      const ty = up % tile.height;
      for (let x = 0; x < rect.w; x++) {
        const tx = (x - gutter + tile.width) % tile.width;
        put(((rect.y + y) * out.width + rect.x + x) * 4, (ty * tile.width + tx) * 4, tile.pixels);
      }
    }
  }

  private static drawAlbedo(out: TexturePixels, rect: PixelRect, src: TexturePixels, part: TexturePart, repeat: number): void {
    const px = out.pixels;
    TextureComposer.fill(out, rect, src, part, repeat, (o, s, from) => {
      const a = part.holes ? 1 : from[s + 3] / 255;
      for (let c = 0; c < 3; c++) px[o + c] = from[s + c] * a + px[o + c] * (1 - a);
      px[o + 3] = part.holes ? from[s + 3] : 255;
    });
  }

  private static drawNormal(out: TexturePixels, rect: PixelRect, src: TexturePixels, part: Pick<TexturePart, 'repeat' | 'upright' | 'gutter' | 'across'>, repeat: number, set: PartTextures): void {
    const px = out.pixels;
    // Turning the image over turns its "up" over too.
    const up = (part.upright ? -1 : 1) * (set.flipGreen ? -1 : 1) * set.strength;
    TextureComposer.fill(out, rect, src, part, repeat, (o, s, from) => {
      const x = (from[s] / 127.5 - 1) * set.strength;
      const y = (from[s + 1] / 127.5 - 1) * up;
      const z = Math.max(from[s + 2] / 127.5 - 1, 0.05);
      const l = Math.hypot(x, y, z);
      px[o] = (x / l + 1) * 127.5;
      px[o + 1] = (y / l + 1) * 127.5;
      px[o + 2] = (z / l + 1) * 127.5;
    });
  }
}

/** Each image's last fitted copy: a slider redraws the atlas many times with the same sizes. */
const lastFit = new WeakMap<TexturePixels, TexturePixels>();

