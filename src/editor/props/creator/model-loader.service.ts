import { Injectable, inject } from '@angular/core';
import { ModelData, ColladaParser, FbxReader, FbxParser, GltfParser } from 'omega-game-engine';
import { ModelImportService } from '@editor/assets/explorer/model-import.service';
import { ModelSource, ModelReader } from '@editor/props/models/model-reader';
import { TexturePixels } from '@editor/props/textures/texture-noise';
import { PropFilesService } from './prop-files.service';
import { tr } from './prop-creator.utils';
import { ImageCodec } from './image-codec';

/** Albedos larger than this are scaled down when read: the atlas cells are smaller anyway. */
const IMAGE_MAX = 1024;

/**
 * Reads model files of the project (FBX, GLB, COLLADA) for the model generator:
 * the engine's parsers, then every albedo the materials name decoded into
 * pixels. Embedded images (FBX, GLB) come with the file; separate ones (COLLADA)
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
    const data = await ModelLoaderService.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
    const { parts, materialCount } = ModelReader.parts(data);
    const images = new Map<number, TexturePixels>();
    const missingImages: string[] = [];
    for (let i = 0; i < data.materials.length; i++) {
      const index = data.materials[i].albedo;
      const image = index === undefined ? undefined : data.images[index];
      if (!image) continue;
      try {
        const pixels = await this.projectPixels(projectId, image.data, image.path);
        if (pixels) images.set(i, pixels);
        else missingImages.push(image.path ?? image.name);
      } catch {
        missingImages.push(image.path ?? image.name);
      }
    }
    return { ref, parts, materials: ModelReader.materials(data, images, materialCount), missingImages };
  }

  /** An image's pixels: embedded bytes, or a project image found by its path. */
  private async projectPixels(projectId: string, data?: Uint8Array, path?: string): Promise<TexturePixels | null> {
    let bytes = data;
    if (!bytes && path) {
      const found = this.importer.resolveProjectImage(path);
      if (!found) return null;
      bytes = await this.files.assetBytes(projectId, found);
    }
    return bytes ? ImageCodec.pixels(await ImageCodec.decode(bytes), IMAGE_MAX) : null;
  }

  /** Parses FBX, GLB or COLLADA bytes. */
  private static async parse(buffer: ArrayBuffer): Promise<ModelData> {
    if (FbxReader.isFbx(buffer)) return FbxParser.parse(buffer);
    if (GltfParser.isGlb(buffer)) return GltfParser.parse(buffer);
    if (ColladaParser.isCollada(buffer)) return ColladaParser.parse(new TextDecoder().decode(buffer));
    throw new Error(tr('error.not_a_model'));
  }
}

