import { ChangeDetectionStrategy, Component, EventEmitter, HostListener, inject, Input, Output, signal } from '@angular/core';
import { Resources } from 'omega-game-engine';
import { AssetService } from 'src/app/api/services/asset.service';
import { EditorService } from '@editor/core/editor.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { DraggedAsset, OMEGA_ASSET_DRAG_TYPE } from '@editor/assets/texture-refs';
import { scoped } from '../../../i18n/i18n';
import { MeshChoice, MeshChoices, ModelChoice } from './mesh-choices';

const tr = scoped('editor.inspectors.mesh_slot');

/**
 * Picks the mesh a renderer draws: a mesh of one of the project's model files (OBJ, FBX, GLB,
 * COLLADA), from a list or by dropping the model from the Asset Explorer. A model with more
 * than one mesh opens its list of meshes.
 */
@Component({
  selector: 'editor-mesh-slot',
  templateUrl: './mesh-slot.html',
  styleUrls: ['../texture-slot/texture-slot.scss', './mesh-slot.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class MeshSlot {
  protected readonly tr = tr;

  private assets = inject(AssetService);
  private editorState = inject(EditorStateService);
  private editor = inject(EditorService);

  @Input() label = tr('label.mesh');
  /** `<model>#mesh/<n>`, or '' for a mesh of its own (a primitive's) or none. */
  @Input() meshUri = '';
  /** Whether the renderer has a mesh of its own, saved with the scene. */
  @Input() hasOwnMesh = false;
  @Output() meshSelected = new EventEmitter<string>();

  protected isOpen = signal(false);
  protected isDragOver = signal(false);
  protected isLoading = signal(false);
  protected search = signal('');
  protected models = signal<ModelChoice[]>([]);
  /** The model whose meshes the list shows; null: the list of models. */
  protected openModel = signal<ModelChoice | null>(null);
  protected meshes = signal<MeshChoice[]>([]);
  protected error = signal('');

  /** Names known across slots: model files by uri, meshes by uri. */
  private static readonly modelNames = signal(new Map<string, string>());
  private static readonly meshNames = signal(new Map<string, string>());

  protected get isEmpty(): boolean {
    return !this.meshUri && !this.hasOwnMesh;
  }

  protected get displayName(): string {
    if (this.meshUri) return MeshChoices.displayName(this.meshUri, MeshSlot.modelNames(), MeshSlot.meshNames());
    return this.hasOwnMesh ? tr('label.own_mesh') : tr('label.no_mesh');
  }

  protected filtered<T extends { name: string }>(list: T[]): T[] {
    const q = this.search().toLowerCase();
    return q ? list.filter((t) => t.name.toLowerCase().includes(q)) : list;
  }

  toggle(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isOpen()) return this.isOpen.set(false);
    this.search.set('');
    this.error.set('');
    this.openModel.set(null);
    this.isOpen.set(true);
    this.loadModels();
  }

  /** Shows a model's meshes; one with a single mesh is chosen at once. */
  async pickModel(model: ModelChoice, event?: MouseEvent): Promise<void> {
    event?.stopPropagation();
    this.error.set('');
    this.isLoading.set(true);
    try {
      const data = await Resources.for(this.editor.gl).getModel(model.uri);
      const meshes = MeshChoices.of(model.uri, data);
      MeshSlot.remember(MeshSlot.modelNames, [[model.uri, model.name]]);
      MeshSlot.remember(MeshSlot.meshNames, meshes.map((m) => [m.uri, m.name]));
      if (meshes.length === 1) return this.choose(meshes[0]);
      this.meshes.set(meshes);
      this.openModel.set(model);
      this.search.set('');
      this.isOpen.set(true);
    } catch (error) {
      console.error(`[MeshSlot] Cannot read ${model.uri}`, error);
      this.error.set(tr('error.model_unreadable', { name: model.name }));
      this.isOpen.set(true);
    } finally {
      this.isLoading.set(false);
    }
  }

  choose(mesh: MeshChoice, event?: MouseEvent): void {
    event?.stopPropagation();
    this.isOpen.set(false);
    this.meshSelected.emit(mesh.uri);
  }

  back(event: MouseEvent): void {
    event.stopPropagation();
    this.openModel.set(null);
    this.search.set('');
  }

  @HostListener('document:click')
  close(): void {
    this.isOpen.set(false);
  }

  onDragOver(event: DragEvent): void {
    if (!event.dataTransfer?.types.includes(OMEGA_ASSET_DRAG_TYPE)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    this.isDragOver.set(true);
  }

  onDragLeave(): void {
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    this.isDragOver.set(false);
    const raw = event.dataTransfer?.getData(OMEGA_ASSET_DRAG_TYPE);
    if (!raw) return;
    event.preventDefault();
    const asset = JSON.parse(raw) as DraggedAsset;
    if (!MeshChoices.isModel(asset)) {
      console.warn(`[MeshSlot] "${asset.name}" is not a model file.`);
      return;
    }
    void this.pickModel({ uri: MeshChoices.modelUri(asset.id), name: asset.name });
  }

  private loadModels(): void {
    const projectId = this.editorState.activeProject()?.id;
    if (!projectId) return;
    this.isLoading.set(true);
    this.assets.listAssets(projectId).subscribe({
      next: (index) => {
        const models = index.assets.filter((a) => MeshChoices.isModel(a)).map((a) => ({ uri: MeshChoices.modelUri(a.id), name: a.filename }));
        MeshSlot.remember(MeshSlot.modelNames, models.map((m) => [m.uri, m.name]));
        this.models.set(models);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  private static remember(names: typeof MeshSlot.modelNames, entries: [string, string][]): void {
    if (!entries.length) return;
    const next = new Map(names());
    for (const [uri, name] of entries) next.set(uri, name);
    names.set(next);
  }
}
