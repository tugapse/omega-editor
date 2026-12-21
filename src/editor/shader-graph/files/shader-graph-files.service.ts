import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CompiledShaderGraph } from 'omega-game-engine';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { AssetPaths } from '@editor/assets/explorer/asset-paths';
import { AssetKinds } from '@editor/assets/explorer/asset-kinds';
import { ASSET_URI_PREFIX } from '@editor/assets/texture-refs';
import { ShaderGraph } from '../model/graph-types';
import { ShaderGraphDocumentFile } from '../document/shader-graph-document-file';
import { defaultShaderGraph } from '../document/default-graph';

/** A `.shadergraph` file of the project. */
export interface ShaderGraphFile {
  id: string;
  /** Virtual path, "Shaders/Water.shadergraph". */
  path: string;
}

/**
 * Reads and writes shader graphs (.shadergraph and the compiled .shader.json
 * beside it) through the asset API.
 */
@Injectable({ providedIn: 'root' })
export class ShaderGraphFilesService {
  private readonly api = inject(AssetService);
  private readonly explorer = inject(AssetsExplorerService);

  /**
   * Reads a graph.
   * @throws DocumentError when the file is not a graph this editor reads.
   */
  async load(projectId: string, file: ShaderGraphFile): Promise<ShaderGraph> {
    return ShaderGraphDocumentFile.read(await firstValueFrom(this.api.getTextAssetContent(projectId, file.id)));
  }

  /**
   * Creates a new graph with a free name in a folder.
   * @param folder The folder ('' for the kind's folder).
   * @param name The name without extension.
   */
  async create(projectId: string, folder: string, name: string): Promise<ShaderGraphFile> {
    const where = folder || AssetKinds.ofType('shadergraph').folder || '';
    const file = new File([ShaderGraphDocumentFile.write(defaultShaderGraph())], `${name}.shadergraph`, { type: 'application/json' });
    const created = await firstValueFrom(this.api.uploadAsset(projectId, file, where ? `${where}/` : '', 'shadergraph', 'rename'));
    return { id: created.id, path: created.virtualPath };
  }

  /**
   * Writes a graph, and its compiled file beside it when it compiles.
   * @returns The compiled file's `asset://` URI, or null when it was not written.
   */
  async save(projectId: string, file: ShaderGraphFile, graph: ShaderGraph, compiled: CompiledShaderGraph | null): Promise<string | null> {
    await firstValueFrom(this.api.updateRawAssetContent(projectId, file.id, { text: ShaderGraphDocumentFile.write(graph) }));
    let uri: string | null = null;
    if (compiled) {
      const folder = AssetPaths.parent(file.path);
      const name = ShaderGraphDocumentFile.compiledName(file.path.split('/').pop()!);
      const written = await firstValueFrom(this.api.uploadAsset(
        projectId, new File([JSON.stringify(compiled)], name, { type: 'application/json' }), folder ? `${folder}/` : '', undefined, 'replace',
      ));
      uri = `${ASSET_URI_PREFIX}${written.id}`;
    }
    void this.explorer.refresh();
    return uri;
  }

  /**
   * The compiled file beside a graph, read from the project.
   * @returns Its URI and contents, or null when it was never written.
   */
  async compiledOf(projectId: string, graphPath: string): Promise<{ uri: string; compiled: CompiledShaderGraph } | null> {
    const path = AssetPaths.join(AssetPaths.parent(graphPath), ShaderGraphDocumentFile.compiledName(graphPath.split('/').pop()!));
    const index = await firstValueFrom(this.api.listAssets(projectId));
    const asset = index.assets.find((a) => a.virtualPath === path);
    if (!asset) return null;
    const text = await firstValueFrom(this.api.getTextAssetContent(projectId, asset.id));
    return { uri: `${ASSET_URI_PREFIX}${asset.id}`, compiled: JSON.parse(text) };
  }

  /** The project's images, for texture properties. */
  async images(projectId: string): Promise<{ uri: string; name: string }[]> {
    const index = await firstValueFrom(this.api.listAssets(projectId));
    return index.assets
      .filter((a) => AssetKinds.ofExtension(AssetPaths.extension(a.virtualPath)).type === 'image')
      .map((a) => ({ uri: `${ASSET_URI_PREFIX}${a.id}`, name: a.virtualPath }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /** The bytes of an `asset://` file, as a blob. */
  async blob(projectId: string, uri: string): Promise<Blob> {
    return firstValueFrom(this.api.getRawAssetContent(projectId, uri.slice(ASSET_URI_PREFIX.length)));
  }
}
