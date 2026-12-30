import { inject, Injectable } from '@angular/core';
import type { TerrainPropEntry } from 'omega-game-engine';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { LoadingService } from 'src/app/services/loading.service';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { ASSET_URI_PREFIX } from '@editor/assets/texture-refs';
import { PropBaker } from '@editor/props/bake/prop-baker';
import { PropFile, PropFilesService } from '@editor/props/creator/prop-files.service';
import { PropDocumentFile } from '@editor/props/prop-document-file';
import { ErrorText } from 'src/shared/error-text';
import { scoped } from '../../../i18n/i18n';
import { STARTER_FOLDER, STARTER_TREES, StarterTree, StarterTrees } from './starter-trees';

const tr = scoped('editor.prop_creator');

/** The trees a terrain starts with: files of the project, made the first time and its own from then on. */
@Injectable({ providedIn: 'root' })
export class StarterTreesService {
  private readonly api = inject(AssetService);
  private readonly files = inject(PropFilesService);
  private readonly explorer = inject(AssetsExplorerService);
  private readonly loading = inject(LoadingService);

  /**
   * The starters as a terrain's entries; those the project does not have are made.
   * @returns The entries; null, having told why, when they could not be made.
   */
  async entries(): Promise<TerrainPropEntry[] | null> {
    const projectId = this.explorer.projectId();
    if (!projectId) return null;
    try {
      const paths = new Map((await firstValueFrom(this.api.listAssets(projectId))).assets.map((a) => [a.virtualPath, a.id]));
      const entries: TerrainPropEntry[] = [];
      for (const tree of STARTER_TREES) entries.push(StarterTrees.entry(tree, await this.asset(projectId, tree, paths)));
      return entries;
    } catch (err) {
      this.explorer.notify(ErrorText.of(err, tr('error.starters_not_made')), 'error');
      return null;
    } finally {
      this.loading.hide();
    }
  }

  /** The baked file of a starter. */
  private async asset(projectId: string, tree: StarterTree, paths: ReadonlyMap<string, string>): Promise<string> {
    const path = `${STARTER_FOLDER}/${tree.file}.prop`, baked = paths.get(PropDocumentFile.bakedName(path));
    if (baked) return `${ASSET_URI_PREFIX}${baked}`;
    this.loading.show(tr('status.making_starter', { name: tree.file }));
    // The bake holds the page: what it is doing has to be on screen before it.
    await new Promise((done) => setTimeout(done, 50));
    const id = paths.get(path);
    // One that was never baked keeps its recipe.
    const doc = id ? await this.files.load(projectId, { id, path }) : StarterTrees.document(tree);
    const file: PropFile = id ? { id, path } : await this.write(projectId, tree, PropDocumentFile.write(doc));
    return this.files.save(projectId, file, doc, await PropBaker.generated(doc));
  }

  private async write(projectId: string, tree: StarterTree, text: string): Promise<PropFile> {
    const made = await firstValueFrom(this.api.uploadAsset(
      projectId, new File([text], `${tree.file}.prop`, { type: 'application/json' }), `${STARTER_FOLDER}/`, 'prop', 'rename',
    ));
    return { id: made.id, path: made.virtualPath };
  }
}
