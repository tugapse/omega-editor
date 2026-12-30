/**
 * The parts of a prop that images can be given to (bark, leaves, a model's
 * material…): where each is in the texture, and how images fill it. Pure.
 */
import { ModelSource, ModelSources } from '../models/model-reader';
import { PropDocument, WHOLE_PART } from '../prop-types';
import { TexturePixels } from './texture-noise';

/** A part of a prop's texture. */
export interface TexturePart {
  /** Its key in the document. */
  id: string;
  /** Its name when it comes from a file (a model's material); the others are named by their id. */
  label?: string;
  /** Where it is in the texture: left, top, right, bottom, 0…1. */
  rect: [number, number, number, number];
  /** The uv's v goes up the shape, so images are turned over to stand upright. */
  upright: boolean;
  /** Whether images may repeat in it: not at all, or both ways. */
  repeat: 'none' | 'both';
  defaultRepeat: number;
  /** Copies of an image side by side across it, whatever it repeats; none: 1. */
  across?: number;
  /** Transparent texels are holes; otherwise they show the generated texture. */
  holes: boolean;
  /** The generated relief (a normal map) is of this part: given an image, it no longer fits. */
  relief?: boolean;
  /** Part of its width, at each side, that goes on with its other side; none: 0. */
  gutter?: number;
}

/** Decoded project images by reference. */
export type ImagePixels = ReadonlyMap<string, TexturePixels>;

/** The images given to a prop's parts. */
export class TextureParts {
  /**
   * The id of a model material's part.
   * @param ref The model file.
   * @param material The material's index in it.
   */
  static modelPartId(ref: string, material: number): string {
    return `${ref}#${material}`;
  }

  /**
   * Every image a prop's parts use.
   * @param doc The prop.
   * @returns References, each once.
   */
  static images(doc: PropDocument): string[] {
    const whole = doc.material.parts[WHOLE_PART];
    const parts = whole?.albedo ? [whole] : Object.values(doc.material.parts);
    return [...new Set(parts.flatMap((p) => [p.albedo, p.normal]).filter((r): r is string => !!r))];
  }

  /**
   * The models with the images given to their materials in place of their own, so
   * the atlas gives each the room its image needs.
   * @param sources The loaded models.
   * @param doc The prop.
   * @param images The decoded images.
   * @returns The same map when nothing changes.
   */
  static withGivenImages(sources: ModelSources, doc: PropDocument, images: ImagePixels): ModelSources {
    const out = new Map<string, ModelSource>();
    let changed = false;
    for (const [ref, model] of sources) {
      const materials = model.materials.map((m, k) => {
        const part = doc.material.parts[TextureParts.modelPartId(ref, k)];
        const albedo = part?.albedo ? images.get(part.albedo) : undefined;
        if (albedo) return { ...m, image: albedo };
        const normal = part?.normal && !m.image ? images.get(part.normal) : undefined;
        // A plain colour's cell is tiny: with a normal map it needs the map's room.
        return normal ? { ...m, image: TextureParts.plain(m.color, normal.width, normal.height) } : m;
      });
      const same = materials.every((m, k) => m === model.materials[k]);
      changed ||= !same;
      out.set(ref, same ? model : { ...model, materials });
    }
    return changed ? out : sources;
  }

  private static plain(color: readonly number[], width: number, height: number): TexturePixels {
    const pixels = new Uint8ClampedArray(width * height * 4);
    const rgba = color.map((c) => c * 255);
    for (let i = 0; i < pixels.length; i += 4) pixels.set(rgba, i);
    return { width, height, pixels };
  }
}

