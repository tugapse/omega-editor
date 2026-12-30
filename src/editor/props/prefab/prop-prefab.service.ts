import { inject, Injectable } from '@angular/core';
import { PropBinFile } from 'omega-game-engine';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetPaths } from '@editor/assets/explorer/asset-paths';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { ASSET_URI_PREFIX } from '@editor/assets/texture-refs';
import { EditorService } from '@editor/core/editor.service';
import { PropFile, PropFilesService } from '@editor/props/creator/prop-files.service';
import { PropPrefab } from './prop-prefab';

/** Saves a prefab of a prop, beside it. */
@Injectable({ providedIn: 'root' })
export class PropPrefabService {
  private readonly api = inject(AssetService);
  private readonly files = inject(PropFilesService);
  private readonly editor = inject(EditorService);
  private readonly explorer = inject(AssetsExplorerService);

  /**
   * Makes the prefab, with a free name: one made before may have been changed since.
   * @param projectId The project.
   * @param file The .prop file.
   * @returns The prefab, or null while the prop has never been baked.
   */
  async create(projectId: string, file: PropFile): Promise<PropFile | null> {
    const path = this.files.bakedPath(file);
    const baked = (await firstValueFrom(this.api.listAssets(projectId))).assets.find((a) => a.virtualPath === path);
    if (!baked) return null;
    const uri = `${ASSET_URI_PREFIX}${baked.id}`, name = file.path.split('/').pop()!.replace(/\.prop$/i, '');
    const bin = PropBinFile.read(await this.files.assetBytes(projectId, uri));
    const text = JSON.stringify(PropPrefab.of(this.editor.gl!, name, uri, bin.header, bin.mesh(0, bin.header.levels - 1)?.vertices));
    const folder = AssetPaths.parent(file.path);
    const made = await firstValueFrom(this.api.uploadAsset(
      projectId, new File([text], `${name}.prefab`, { type: 'application/json' }), folder ? `${folder}/` : '', 'prefab', 'rename',
    ));
    void this.explorer.refresh();
    return { id: made.id, path: made.virtualPath };
  }
}
