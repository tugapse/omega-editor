import { inject, Injectable } from '@angular/core';
import { AnimationClipData, AnimationClipFile, Resources } from 'omega-game-engine';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetKinds } from '@editor/assets/explorer/asset-kinds';
import { AssetPaths } from '@editor/assets/explorer/asset-paths';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { EditorService } from '@editor/core/editor.service';
import { ProjectSyncService } from '@editor/core/project-sync.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { ASSET_URI_PREFIX } from '@editor/assets/texture-refs';

const KIND = AssetKinds.ofType('animation');

/** Reads and writes the project's animation files (`.anim`). */
@Injectable({ providedIn: 'root' })
export class AnimationFilesService {
  private readonly api = inject(AssetService);
  private readonly explorer = inject(AssetsExplorerService);
  private readonly editor = inject(EditorService);
  private readonly state = inject(EditorStateService);
  private readonly sync = inject(ProjectSyncService);

  /** Makes a file for a clip (an empty one, or with what `from` has), with a free name. Returns its address and name. */
  async create(name: string, from?: AnimationClipData): Promise<{ uri: string; name: string }> {
    const folder = KIND.folder!;
    const fileName = AssetPaths.free(`${name.replace(/[\\/:*?"<>|]/g, '_')}.anim`, this.explorer.namesIn(folder));
    const text = AnimationClipFile.write({ ...(from ?? AnimationClipFile.empty('')), name: AssetPaths.split(fileName).base });
    const file = new File([text], fileName, { type: 'application/json' });
    const created = await this.sync.own(() => firstValueFrom(this.api.uploadAsset(this.project(), file, `${folder}/`, KIND.type, 'rename')));
    await this.explorer.refresh();
    return { uri: `${ASSET_URI_PREFIX}${created.id}`, name: AssetPaths.split(created.virtualPath.split('/').pop()!).base };
  }

  async read(uri: string): Promise<AnimationClipData> {
    return AnimationClipFile.read(await firstValueFrom(this.api.getTextAssetContent(this.project(), AnimationFilesService.id(uri))));
  }

  /** Writes a clip; Animators that load it from now on get the new one. */
  async write(uri: string, clip: AnimationClipData, project = this.project()): Promise<void> {
    const text = AnimationClipFile.write(clip);
    await this.sync.own(() => firstValueFrom(this.api.updateRawAssetContent(project, AnimationFilesService.id(uri), { text })));
    Resources.for(this.editor.gl).animations.remove(uri);
  }

  /** The open project's id. */
  project(): string {
    const id = this.state.activeProject()?.id;
    if (!id) throw new Error('No project is open.');
    return id;
  }

  private static id(uri: string): string {
    return uri.slice(ASSET_URI_PREFIX.length);
  }
}
