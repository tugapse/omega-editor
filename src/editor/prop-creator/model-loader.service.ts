import { Injectable, inject } from '@angular/core';
import { isCollada, isFbx, ModelData, parseCollada, parseFbx } from 'omega-game-engine';
import { ModelImportService } from '@editor/components/asset-explorer/model-import.service';
import { modelMaterials, modelParts, ModelSource } from '@editor/scene/props/models/model-source';
import { TexturePixels } from '@editor/scene/props/textures/texture-noise';
import { decodeImage } from './png-codec';
import { PropFilesService } from './prop-files.service';
import { tr } from './prop-creator.utils';

/** Albedos larger than this are scaled down when read: the atlas cells are smaller anyway. */
const IMAGE_MAX = 1024;

/**
 * Reads model files of the project (FBX, COLLADA) for the model generator:
 * the engine's parsers, then every albedo the materials name decoded into
 * pixels. Embedded images (FBX) come with the file; separate ones (COLLADA)
 * are looked up in the project by name.
 */
@Injectable({ providedIn: 'root' })
export class ModelLoaderService {
  private readonly files = inject(PropFilesService);
  private readonly importer = inject(ModelImportService);

  /**
   * Reads a model.
   * @param projectId The project.
   * @param ref "asset://<id>" of the model file.
   * @returns The model ready for the bake.
   * @throws Error when the file is not a model the engine can read.
   */
  async load(projectId: string, ref: string): Promise<ModelSource> {
    const bytes = await this.files.assetBytes(projectId, ref);
    const data = await parseModel(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
    const { parts, materialCount } = modelParts(data);
    const images = new Map<number, TexturePixels>();
    const missingImages: string[] = [];
    for (let i = 0; i < data.materials.length; i++) {
      const index = data.materials[i].albedo;
      const image = index === undefined ? undefined : data.images[index];
      if (!image) continue;
      try {
        const pixels = await this.imagePixels(projectId, image.data, image.path);
        if (pixels) images.set(i, pixels);
        else missingImages.push(image.path ?? image.name);
      } catch {
        missingImages.push(image.path ?? image.name);
      }
    }
    return { ref, parts, materials: modelMaterials(data, images, materialCount), missingImages };
  }

  /** An image's pixels: embedded bytes, or a project image found by its path. */
  private async imagePixels(projectId: string, data?: Uint8Array, path?: string): Promise<TexturePixels | null> {
    let bytes = data;
    if (!bytes && path) {
      const found = this.importer.resolveProjectImage(path);
      if (!found) return null;
      bytes = await this.files.assetBytes(projectId, found);
    }
    return bytes ? toPixels(await decodeImage(bytes)) : null;
  }
}

/** Parses FBX or COLLADA bytes. */
async function parseModel(buffer: ArrayBuffer): Promise<ModelData> {
  if (isFbx(buffer)) return parseFbx(buffer);
  if (isCollada(buffer)) return parseCollada(new TextDecoder().decode(buffer));
  throw new Error(tr('error.not_a_model'));
}

/** Decoded image to RGBA pixels, scaled down to IMAGE_MAX when larger. */
function toPixels(image: ImageBitmap): TexturePixels {
  const k = Math.min(1, IMAGE_MAX / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * k));
  const height = Math.max(1, Math.round(image.height * k));
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(image, 0, 0, width, height);
  image.close();
  return { width, height, pixels: ctx.getImageData(0, 0, width, height).data };
}
