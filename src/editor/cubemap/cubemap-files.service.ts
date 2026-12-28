import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CubemapFile, CubemapImages, Resources } from 'omega-game-engine';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { AssetKinds } from '@editor/assets/explorer/asset-kinds';
import { AssetPaths } from '@editor/assets/explorer/asset-paths';
import { TextureRefs } from '@editor/assets/texture-refs';

/** A `.cubemap` file of the project. */
export interface CubemapFileRef {
  id: string;
  path: string;
}

/** Reads and writes cubemap files through the asset API. */
@Injectable({ providedIn: 'root' })
export class CubemapFilesService {
  private readonly api = inject(AssetService);
  private readonly explorer = inject(AssetsExplorerService);

  /**
   * Makes an empty cubemap with a free name.
   * @param folder The folder ('' for the kind's folder).
   * @param name The name without extension.
   */
  async create(projectId: string, folder: string, name: string): Promise<CubemapFileRef> {
    const where = folder || AssetKinds.ofType('cubemap').folder || '';
    const fileName = AssetPaths.free(`${name}.cubemap`, this.explorer.namesIn(where));
    const file = new File([CubemapFile.write({})], fileName, { type: 'application/json' });
    const created = await firstValueFrom(this.api.uploadAsset(projectId, file, where ? `${where}/` : '', 'cubemap', 'rename'));
    await this.explorer.refresh();
    return { id: created.id, path: created.virtualPath };
  }

  /** @throws Error when the file is not a cubemap this editor reads. */
  async load(projectId: string, file: CubemapFileRef): Promise<CubemapImages> {
    return CubemapFile.read(await firstValueFrom(this.api.getTextAssetContent(projectId, file.id)));
  }

  /** Writes a cubemap; the scene shows it at once. */
  async save(projectId: string, file: CubemapFileRef, images: CubemapImages): Promise<void> {
    await firstValueFrom(this.api.updateRawAssetContent(projectId, file.id, { text: CubemapFile.write(images) }));
    await Resources.reloadCubemap(TextureRefs.uri(file.id));
  }

  /** The bytes of a side's image. */
  image(projectId: string, uri: string): Promise<Blob> {
    return firstValueFrom(this.api.getRawAssetContent(projectId, TextureRefs.assetId(uri) ?? ''));
  }
}
