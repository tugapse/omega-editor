import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CompiledShaderGraph } from 'omega-game-engine';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { snapshotGraph } from '../preview/graph-snapshot';
import { ShaderGraphFilesService } from './shader-graph-files.service';

/**
 * The icons of shader graphs in the assets: the graph drawn on a ball, kept
 * by the API as the file's picture. Taken when a graph is saved, and once
 * for a graph shown without one (a project made from a template).
 */
@Injectable({ providedIn: 'root' })
export class ShaderGraphThumbnails {
  private readonly api = inject(AssetService);
  private readonly files = inject(ShaderGraphFilesService);
  private readonly explorer = inject(AssetsExplorerService);
  /** Graphs already tried this session, made or not: never asked twice. */
  private readonly tried = new Set<string>();
  /** One picture at a time: each needs its own GL context. */
  private queue: Promise<unknown> = Promise.resolve();

  /**
   * Takes the picture of a graph and stores it.
   * @param refresh Refresh the assets afterwards (they then show it).
   */
  take(projectId: string, graphId: string, compiled: CompiledShaderGraph, refresh = true): Promise<void> {
    this.tried.add(graphId);
    const run = this.queue.then(async () => {
      try {
        const picture = await snapshotGraph(compiled, (uri) => this.files.blob(projectId, uri));
        await firstValueFrom(this.api.saveThumbnail(projectId, graphId, picture));
        if (refresh) await this.explorer.refresh();
      } catch (error) {
        console.warn('[ShaderGraphThumbnails] No picture for the graph', graphId, error);
      }
    });
    this.queue = run;
    return run;
  }

  /** Takes the picture of a graph that has none, from its compiled file, once. */
  ensure(projectId: string, graph: { id: string; path: string }): void {
    if (this.tried.has(graph.id)) return;
    this.tried.add(graph.id);
    void this.files.compiledOf(projectId, graph.path).then(
      (found) => (found ? this.take(projectId, graph.id, found.compiled) : undefined),
      () => undefined,
    );
  }
}
