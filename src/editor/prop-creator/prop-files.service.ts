import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetsExplorerService } from '@editor/components/asset-explorer/assets-explorer.service';
import { kindOfType } from '@editor/components/asset-explorer/asset-kinds';
import { isImportableModel } from '@editor/components/asset-explorer/model-import.service';
import { joinPath, parentPath } from '@editor/components/asset-explorer/asset-paths';
import { ASSET_URI_PREFIX } from '@editor/scene/texture-refs';
import { bakedNameFor, readProp, writeProp } from '@editor/scene/props/prop-document';
import { PropCategory, PropDocument, newProp } from '@editor/scene/props/prop-types';

/** A prop file of the project. */
export interface PropFile {
  id: string;
  /** Virtual path, "Props/Boulder.prop". */
  path: string;
}

/** An image or model file of the project a prop can use. */
export interface ImageFile {
  /** "asset://<id>". */
  ref: string;
  path: string;
}

/**
 * Reads and writes props (.prop and the baked .prop.bin beside it) through
 * the asset API.
 */
@Injectable({ providedIn: 'root' })
export class PropFilesService {
  private readonly api = inject(AssetService);
  private readonly explorer = inject(AssetsExplorerService);

  /**
   * Reads a prop.
   * @param projectId The project.
   * @param file The .prop file.
   * @returns Its recipe.
   * @throws DocumentError when the file is not a prop this editor can read.
   */
  async load(projectId: string, file: PropFile): Promise<PropDocument> {
    return readProp(await firstValueFrom(this.api.getTextAssetContent(projectId, file.id)));
  }

  /**
   * Creates a prop of a category in the kind's folder, with a free name.
   * @param projectId The project.
   * @param category Its category.
   * @param name The name without extension.
   * @returns The file created.
   */
  async create(projectId: string, category: PropCategory, name: string): Promise<PropFile> {
    const folder = kindOfType('prop').folder ?? '';
    const created = await firstValueFrom(this.api.uploadAsset(
      projectId, new File([writeProp(newProp(category))], `${name}.prop`, { type: 'application/json' }), folder ? `${folder}/` : '', 'prop', 'rename',
    ));
    void this.explorer.refresh();
    return { id: created.id, path: created.virtualPath };
  }

  /**
   * Writes a prop's recipe and its baked file.
   * @param projectId The project.
   * @param file The .prop file.
   * @param prop The recipe.
   * @param baked The .prop.bin bytes.
   */
  async save(projectId: string, file: PropFile, prop: PropDocument, baked: Uint8Array): Promise<void> {
    await firstValueFrom(this.api.updateRawAssetContent(projectId, file.id, { text: writeProp(prop) }));
    const folder = parentPath(file.path);
    const name = bakedNameFor(file.path.split('/').pop()!);
    await firstValueFrom(this.api.uploadAsset(
      projectId, new File([baked as Uint8Array<ArrayBuffer>], name, { type: 'application/octet-stream' }),
      folder ? `${folder}/` : '', undefined, 'replace',
    ));
    void this.explorer.refresh();
  }

  /**
   * The project's images, by path.
   * @param projectId The project.
   */
  async images(projectId: string): Promise<ImageFile[]> {
    const index = await firstValueFrom(this.api.listAssets(projectId));
    return index.assets
      .filter((a) => a.assetType === 'image' && /\.(png|jpe?g|webp)$/i.test(a.virtualPath))
      .map((a) => ({ ref: `${ASSET_URI_PREFIX}${a.id}`, path: a.virtualPath }))
      .sort((a, b) => a.path.localeCompare(b.path));
  }

  /**
   * The project's model files the engine can read (FBX, COLLADA), by path.
   * @param projectId The project.
   */
  async models(projectId: string): Promise<ImageFile[]> {
    const index = await firstValueFrom(this.api.listAssets(projectId));
    return index.assets
      .filter((a) => isImportableModel(a.virtualPath))
      .map((a) => ({ ref: `${ASSET_URI_PREFIX}${a.id}`, path: a.virtualPath }))
      .sort((a, b) => a.path.localeCompare(b.path));
  }

  /**
   * The bytes of an asset.
   * @param projectId The project.
   * @param ref "asset://<id>".
   */
  async assetBytes(projectId: string, ref: string): Promise<Uint8Array> {
    const blob = await firstValueFrom(this.api.getRawAssetContent(projectId, ref.slice(ASSET_URI_PREFIX.length)));
    return new Uint8Array(await blob.arrayBuffer());
  }

  /**
   * The path of the baked file of a prop.
   * @param file The .prop file.
   */
  bakedPath(file: PropFile): string {
    return joinPath(parentPath(file.path), bakedNameFor(file.path.split('/').pop()!));
  }
}
