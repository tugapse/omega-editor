import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetKinds } from '@editor/assets/explorer/asset-kinds';
import { AssetPaths } from '@editor/assets/explorer/asset-paths';
import { EditorService } from '@editor/core/editor.service';
import { NodeRegistry } from '../nodes/node-registry';
import { compileShaderGraph } from '../compiler/graph-compiler';
import { ShaderGraphFilesService } from '../files/shader-graph-files.service';
import { ShaderGraphThumbnails } from '../files/shader-graph-thumbnails.service';
import { refreshShaderGraph } from '../scene/shader-graph-scene';
import { UserNode, userNodeDef, userNodeType } from './user-node';
import { UserNodeFile } from './user-node-file';

/** A `.shadernode` file of the project. */
export interface UserNodeFileRef {
  id: string;
  /** Virtual path, "Shaders/Hex grid.shadernode". */
  path: string;
}

/**
 * The project's own shader graph nodes: reads the `.shadernode` files into the
 * node registry, writes them, and compiles again the graphs that use one that
 * changed (their `.shader.json` is what the game reads).
 */
@Injectable({ providedIn: 'root' })
export class UserNodesService {
  private readonly api = inject(AssetService);
  private readonly editor = inject(EditorService);
  private readonly graphs = inject(ShaderGraphFilesService);
  private readonly thumbnails = inject(ShaderGraphThumbnails);
  private project: string | null = null;
  private loading: Promise<void> | null = null;

  /**
   * Puts a project's nodes in the registry, once per project (again with `force`).
   * A file that cannot be read is left out, with a message in the console.
   */
  load(projectId: string, force = false): Promise<void> {
    if (!force && this.project === projectId && this.loading) return this.loading;
    this.project = projectId;
    this.loading = this.readAll(projectId).catch((error) => {
      console.error('[UserNodes]', error);
      this.loading = null;
    });
    return this.loading;
  }

  /** Reads one node file. */
  async read(projectId: string, id: string): Promise<UserNode> {
    return UserNodeFile.read(await firstValueFrom(this.api.getTextAssetContent(projectId, id)));
  }

  /**
   * Makes a node file with a free name in a folder ('' for Shaders/).
   * @param name The name without extension, also the node's.
   */
  async create(projectId: string, folder: string, name: string): Promise<UserNodeFileRef> {
    const where = folder || AssetKinds.ofType('shadernode').folder || '';
    const file = new File([UserNodeFile.write(UserNodeFile.starter(name))], `${name}.shadernode`, { type: 'application/json' });
    const created = await firstValueFrom(this.api.uploadAsset(projectId, file, where ? `${where}/` : '', 'shadernode', 'rename'));
    const node = UserNodeFile.read(await firstValueFrom(this.api.getTextAssetContent(projectId, created.id)));
    NodeRegistry.putUserNode(userNodeDef(created.id, node));
    return { id: created.id, path: created.virtualPath };
  }

  /**
   * Writes a node, puts it in the registry and compiles again the graphs that use it.
   * @returns How many graphs were compiled again.
   */
  async save(projectId: string, file: UserNodeFileRef, node: UserNode): Promise<number> {
    await firstValueFrom(this.api.updateRawAssetContent(projectId, file.id, { text: UserNodeFile.write(node) }));
    NodeRegistry.putUserNode(userNodeDef(file.id, node));
    return this.recompileUsers(projectId, userNodeType(file.id));
  }

  /** Compiles again and writes the compiled file of every graph that has a node of this type, or a subgraph that holds one. */
  private async recompileUsers(projectId: string, type: string): Promise<number> {
    const types = typesHolding(type);
    const index = await firstValueFrom(this.api.listAssets(projectId));
    const graphs = index.assets.filter((a) => AssetKinds.ofExtension(AssetPaths.extension(a.virtualPath)).type === 'shadergraph');
    let count = 0;
    for (const asset of graphs) {
      const file = { id: asset.id, path: asset.virtualPath };
      try {
        const graph = await this.graphs.load(projectId, file);
        if (!graph.nodes.some((n) => types.has(n.type))) continue;
        const compiled = compileShaderGraph(graph).compiled;
        if (!compiled) continue;
        const uri = await this.graphs.save(projectId, file, graph, compiled);
        if (uri) await refreshShaderGraph(this.editor.gl, this.editor.scene, uri, compiled);
        void this.thumbnails.take(projectId, file.id, compiled);
        count++;
      } catch (error) {
        console.error(`[UserNodes] Could not compile ${asset.virtualPath} again`, error);
      }
    }
    return count;
  }

  private async readAll(projectId: string): Promise<void> {
    const index = await firstValueFrom(this.api.listAssets(projectId));
    const files = index.assets.filter((a) => AssetKinds.ofExtension(AssetPaths.extension(a.virtualPath)).type === 'shadernode');
    const defs = await Promise.all(files.map(async (asset) => {
      try {
        return userNodeDef(asset.id, await this.read(projectId, asset.id));
      } catch (error) {
        console.error(`[UserNodes] Could not read ${asset.virtualPath}`, error);
        return null;
      }
    }));
    if (this.project === projectId) NodeRegistry.setUserNodes(defs.filter((d) => d !== null));
  }
}

/** A type, and every subgraph that holds it, directly or through other subgraphs. */
export function typesHolding(type: string): Set<string> {
  const types = new Set([type]);
  for (let grew = true; grew;) {
    grew = false;
    for (const def of NodeRegistry.all()) {
      if (!def.subgraph || types.has(def.type) || !def.subgraph.nodes.some((n) => types.has(n.type))) continue;
      types.add(def.type);
      grew = true;
    }
  }
  return types;
}
