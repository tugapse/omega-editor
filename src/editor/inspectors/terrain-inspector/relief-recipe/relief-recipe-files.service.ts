import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetsExplorerService } from '@editor/components/asset-explorer/assets-explorer.service';
import { BlobArrays } from '@editor/assets/editor-document';
import { ReliefRecipe } from '@editor/scene/relief-layers/layer-types';
import { RecipeDocument } from '@editor/scene/relief-layers/recipe-document';
import { BlobPack } from '@editor/assets/blob-pack';
import { AssetKinds } from '@editor/components/asset-explorer/asset-kinds';
import { AssetPaths } from '@editor/components/asset-explorer/asset-paths';

/** A recipe file of the project. */
export interface RecipeFile {
  id: string;
  /** Virtual path, "Terrain/Valley.relief". */
  path: string;
}

/** A recipe as read from its files. */
export interface LoadedRecipe {
  recipe: ReliefRecipe;
  arrays: BlobArrays;
  file: RecipeFile;
}

/**
 * Reads and writes relief recipes (.relief and the .relief.bin beside it)
 * through the asset API.
 */
@Injectable({ providedIn: 'root' })
export class ReliefRecipeFilesService {
  private readonly api = inject(AssetService);
  private readonly explorer = inject(AssetsExplorerService);

  /**
   * The recipe files of a project, by path.
   * @param projectId The project.
   * @returns The files.
   */
  async list(projectId: string): Promise<RecipeFile[]> {
    const index = await firstValueFrom(this.api.listAssets(projectId));
    return index.assets
      .filter((a) => a.assetType === 'relief' || a.virtualPath.toLowerCase().endsWith('.relief'))
      .map((a) => ({ id: a.id, path: a.virtualPath }))
      .sort((a, b) => a.path.localeCompare(b.path));
  }

  /**
   * Reads a recipe and its painted maps.
   * @param projectId The project.
   * @param file The recipe file.
   * @returns The recipe.
   * @throws DocumentError when the file is not a recipe this editor can read.
   */
  async load(projectId: string, file: RecipeFile): Promise<LoadedRecipe> {
    const text = await firstValueFrom(this.api.getTextAssetContent(projectId, file.id));
    const { recipe, blobs } = RecipeDocument.read(text);
    let arrays: BlobArrays = {};
    if (blobs) {
      const binPath = AssetPaths.join(AssetPaths.parent(file.path), blobs.file);
      const index = await firstValueFrom(this.api.listAssets(projectId));
      const bin = index.assets.find((a) => a.virtualPath === binPath);
      if (bin) arrays = BlobPack.unpack(await (await firstValueFrom(this.api.getRawAssetContent(projectId, bin.id))).arrayBuffer(), blobs);
    }
    return { recipe, arrays, file };
  }

  /**
   * Writes a recipe. A new one goes to the kind's folder with a free name.
   * @param projectId The project.
   * @param recipe The recipe.
   * @param arrays Its painted maps.
   * @param target The file to write, or a name for a new one ("Valley").
   * @returns The file written.
   */
  async save(projectId: string, recipe: ReliefRecipe, arrays: BlobArrays, target: RecipeFile | string): Promise<RecipeFile> {
    const existing = typeof target === 'string' ? null : target;
    let file: RecipeFile;
    if (existing) {
      file = existing;
    } else {
      // Reserve the name first (the API picks a free one), so the binary can be named after it.
      const name = `${(target as string).trim() || 'Relief'}.relief`;
      const folder = AssetKinds.ofType('relief').folder ?? '';
      const created = await firstValueFrom(this.api.uploadAsset(
        projectId, new File(['{}'], name, { type: 'application/json' }), folder ? `${folder}/` : '', 'relief', 'rename',
      ));
      file = { id: created.id, path: created.virtualPath };
    }
    const fileName = file.path.split('/').pop()!;
    const { text, bytes } = RecipeDocument.write(recipe, arrays, RecipeDocument.binName(fileName));
    await firstValueFrom(this.api.updateRawAssetContent(projectId, file.id, { text }));
    if (bytes) {
      const folder = AssetPaths.parent(file.path);
      await firstValueFrom(this.api.uploadAsset(
        projectId, new File([bytes as Uint8Array<ArrayBuffer>], RecipeDocument.binName(fileName), { type: 'application/octet-stream' }),
        folder ? `${folder}/` : '', undefined, 'replace',
      ));
    }
    void this.explorer.refresh();
    return file;
  }
}
