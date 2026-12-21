import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { ColorMaterial, MeshRendererBehaviour } from 'omega-game-engine';
import { INSPECTED_BEHAVIOUR } from '@editor/inspectors/behaviour-inspector/inspected-behaviour';
import { SceneHistoryService } from '@editor/scene/history/scene-history.service';
import { EditorService } from '@editor/core/editor.service';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { ASSET_URI_PREFIX } from '@editor/assets/texture-refs';
import { MaterialFilesService } from '../material-files.service';
import { instanceMaterial, shareMaterial } from '../material-scene';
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
  private readonly history = inject(SceneHistoryService);
  private readonly inspected = inject(INSPECTED_BEHAVIOUR, { optional: true });

  /** The renderer whose material this is, when the inspector shows one. */
  protected renderer(): MeshRendererBehaviour | null {
    const behaviour = this.inspected?.behaviour;
    return behaviour instanceof MeshRendererBehaviour && behaviour.shader?.material === this.material() ? behaviour : null;
  }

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

  /** This object gets a copy of the shared material of its own. */
  protected async makeInstance(): Promise<void> {
    const renderer = this.renderer();
    if (!renderer) return;
    await this.run(async () => {
      const name = renderer.parent?.name ?? '';
      const step = await instanceMaterial(this.editor.gl, renderer, tr('label.history_instance', { name }));
      this.history.record({
        label: step.label,
        undo: async () => { await step.undo(); this.editor.inspectAgain.emit(); },
        redo: async () => { await step.redo(); this.editor.inspectAgain.emit(); },
      });
      this.editor.sceneEdited.emit();
      this.editor.inspectAgain.emit();
      this.explorer.notify(tr('status.instance_made', { name: this.fileName() }));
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
