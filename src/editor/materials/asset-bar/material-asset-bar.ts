import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { ColorMaterial } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { ASSET_URI_PREFIX } from '@editor/assets/texture-refs';
import { MaterialFilesService } from '../material-files.service';
import { shareMaterial } from '../material-scene';
import { tr } from '../materials.i18n';

/**
 * Above a material in the inspector: the file it is shared from, to save it,
 * or a button that makes it a file other objects can share.
 */
@Component({
  selector: 'editor-material-asset-bar',
  templateUrl: './material-asset-bar.html',
  styleUrl: './material-asset-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MaterialAssetBar {
  protected readonly tr = tr;
  private readonly editor = inject(EditorService);
  private readonly explorer = inject(AssetsExplorerService);
  private readonly files = inject(MaterialFilesService);

  readonly material = input.required<ColorMaterial>();
  protected readonly busy = signal(false);

  /** The file's path, when the material is one. */
  protected filePath(): string | null {
    const uri = this.material().assetUri;
    if (!uri.startsWith(ASSET_URI_PREFIX)) return null;
    return this.explorer.findFile(uri.slice(ASSET_URI_PREFIX.length))?.path ?? uri;
  }

  protected fileName(): string {
    return this.filePath()?.split('/').pop() ?? '';
  }

  protected async save(): Promise<void> {
    const project = this.explorer.projectId();
    if (!project) return;
    await this.run(async () => {
      await this.files.save(project, this.material());
      this.explorer.notify(tr('status.material_saved', { name: this.fileName() }));
    });
  }

  protected async saveAsFile(): Promise<void> {
    const project = this.explorer.projectId();
    if (!project) return;
    await this.run(async () => {
      const material = this.material();
      const created = await this.files.create(project, '', material.name || tr('label.new_material_name'), material);
      await shareMaterial(this.editor.scene, material, created.uri);
      this.editor.onSceneUpdated.emit(this.editor.scene);
      this.editor.sceneEdited.emit();
      this.editor.inspectAgain.emit();
      this.explorer.notify(tr('status.material_created', { path: created.path }));
    });
  }

  private async run(work: () => Promise<void>): Promise<void> {
    this.busy.set(true);
    try {
      await work();
    } catch (error) {
      console.error('[MaterialAssetBar]', error);
      this.explorer.notify(tr('error.material_save_failed', { message: (error as Error).message }), 'error');
    } finally {
      this.busy.set(false);
    }
  }
}
