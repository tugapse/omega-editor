import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetsExplorerService } from '@editor/components/asset-explorer/assets-explorer.service';
import { ASSET_URI_PREFIX } from '@editor/scene/texture-refs';
import { PropCategory, PropDocument } from '@editor/scene/props/prop-types';
import { PropDefaults } from '@editor/scene/props/prop-defaults';
import { PropDocumentFile } from '@editor/scene/props/prop-document';
import { AssetKinds } from '@editor/components/asset-explorer/asset-kinds';
import { ModelImportService } from '@editor/components/asset-explorer/model-import.service';
import { AssetPaths } from '@editor/components/asset-explorer/asset-paths';

/** A prop file of the project. */
export interface PropFile {
  id: string;
  /** Virtual path, "Props/Boulder.prop". */
  path: string;
}

/** A model file of the project a prop can use. */
export interface ModelFile {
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
    return PropDocumentFile.read(await firstValueFrom(this.api.getTextAssetContent(projectId, file.id)));
  }

  /**
   * Creates a prop of a category in the kind's folder, with a free name.
   * @param projectId The project.
   * @param category Its category.
   * @param name The name without extension.
   * @returns The file created.
   */
  async create(projectId: string, category: PropCategory, name: string): Promise<PropFile> {
    const folder = AssetKinds.ofType('prop').folder ?? '';
    const created = await firstValueFrom(this.api.uploadAsset(
      projectId, new File([PropDocumentFile.write(PropDefaults.create(category))], `${name}.prop`, { type: 'application/json' }), folder ? `${folder}/` : '', 'prop', 'rename',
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
    await firstValueFrom(this.api.updateRawAssetContent(projectId, file.id, { text: PropDocumentFile.write(prop) }));
    const folder = AssetPaths.parent(file.path);
    const name = PropDocumentFile.bakedName(file.path.split('/').pop()!);
    await firstValueFrom(this.api.uploadAsset(
      projectId, new File([baked as Uint8Array<ArrayBuffer>], name, { type: 'application/octet-stream' }),
      folder ? `${folder}/` : '', undefined, 'replace',
    ));
    void this.explorer.refresh();
  }

  /**
   * The project's model files the engine can read (FBX, COLLADA), by path.
   * @param projectId The project.
   */
  async models(projectId: string): Promise<ModelFile[]> {
    const index = await firstValueFrom(this.api.listAssets(projectId));
    return index.assets
      .filter((a) => ModelImportService.isImportable(a.virtualPath))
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
    return AssetPaths.join(AssetPaths.parent(file.path), PropDocumentFile.bakedName(file.path.split('/').pop()!));
  }
}
