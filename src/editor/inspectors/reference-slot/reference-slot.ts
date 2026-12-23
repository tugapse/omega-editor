import { ChangeDetectionStrategy, Component, ElementRef, EventEmitter, HostListener, inject, Input, Output, signal, ViewChild } from '@angular/core';
import type { InspectorReference } from 'omega-game-engine';
import { SceneEntity } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { AssetService } from 'src/app/api/services/asset.service';
import { DraggedAsset, OMEGA_ASSET_DRAG_TYPE } from '@editor/assets/texture-refs';
import { OMEGA_ENTITY_DRAG_TYPE } from '@editor/assets/explorer/asset-drag';
import { scoped } from '../../../i18n/i18n';
import { ReferenceChoice, ReferenceChoices } from './reference-choices';

const tr = scoped('editor.inspectors.reference_slot');

/** What a reference field is given: an entity, a prefab's address, or nothing. */
export type ReferenceValue = SceneEntity | string | null;

/**
 * A field that refers to an entity of the scene (`@entity`) or to a prefab (`@prefab`). Drop
 * one in (an entity from the scene tree, a prefab from the Asset Explorer), or click to
 * search the scene's entities or the project's prefabs. Emits what was chosen, or null.
 */
@Component({
  selector: 'editor-reference-slot',
  templateUrl: './reference-slot.html',
  styleUrl: './reference-slot.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ReferenceSlot {
  protected readonly tr = tr;

  private readonly editorService = inject(EditorService);
  private readonly editorState = inject(EditorStateService);
  private readonly assetService = inject(AssetService);

  /** The row's label. */
  @Input() label = '';
  /** What the field takes. */
  @Input() reference: InspectorReference = { kind: 'entity' };
  /** What it holds now. */
  @Input() value: unknown = null;
  /** The id of an entity it points at that is not in the scene. */
  @Input() missing: string | undefined;
  /** Emits what was chosen. */
  @Output() picked = new EventEmitter<ReferenceValue>();

  @ViewChild('searchBox') private searchBox?: ElementRef<HTMLInputElement>;

  readonly isOpen = signal(false);
  readonly isDragOver = signal(false);
  readonly isLoading = signal(false);
  readonly search = signal('');
  readonly choices = signal<ReferenceChoice[]>([]);

  /** Prefab names by asset id, shared by every slot of the project. */
  private static prefabNames = signal(new Map<string, string>());
  private static namesProject: string | null = null;

  constructor() {
    this.loadPrefabNames();
  }

  get isPrefab(): boolean {
    return this.reference.kind === 'prefab';
  }

  get isEmpty(): boolean {
    return this.isPrefab ? !this.value : !(this.value instanceof SceneEntity);
  }

  /** The name of what it holds, or what it should take. */
  get displayName(): string {
    if (this.value instanceof SceneEntity) return this.value.name || '—';
    if (this.isPrefab && typeof this.value === 'string' && this.value) {
      const id = ReferenceChoices.assetId(this.value);
      return (id && ReferenceSlot.prefabNames().get(id)) || this.value;
    }
    if (this.missing) return tr('label.missing', { id: this.missing.slice(0, 8) });
    return this.isPrefab ? tr('label.none_prefab') : this.reference.behaviour ? tr('label.none_with', { behaviour: this.reference.behaviour }) : tr('label.none_entity');
  }

  get icon(): string {
    return this.isPrefab ? 'fa-cubes' : 'fa-cube';
  }

  /** The choices that match the search. */
  get shown(): ReferenceChoice[] {
    return ReferenceChoices.filter(this.choices(), this.search());
  }

  toggle(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isOpen()) return this.isOpen.set(false);
    this.search.set('');
    this.isOpen.set(true);
    if (this.isPrefab) this.loadPrefabs();
    else this.choices.set(ReferenceChoices.entities(this.editorService.scene?.objects ?? [], this.reference));
    setTimeout(() => this.searchBox?.nativeElement.focus());
  }

  choose(value: ReferenceValue, event?: Event): void {
    event?.stopPropagation();
    this.isOpen.set(false);
    this.picked.emit(value);
  }

  /** Enter takes the first match; Escape closes. */
  onSearchKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') this.isOpen.set(false);
    if (event.key === 'Enter' && this.shown.length) this.choose(this.shown[0].value, event);
  }

  @HostListener('document:click')
  close(): void {
    this.isOpen.set(false);
  }

  onDragOver(event: DragEvent): void {
    const types = event.dataTransfer?.types ?? [];
    if (!types.includes(this.isPrefab ? OMEGA_ASSET_DRAG_TYPE : OMEGA_ENTITY_DRAG_TYPE)) return;
    event.preventDefault();
    event.dataTransfer!.dropEffect = 'link';
    this.isDragOver.set(true);
  }

  onDragLeave(): void {
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    this.isDragOver.set(false);
    const value = this.isPrefab ? this.droppedPrefab(event) : this.droppedEntity(event);
    if (value === undefined) return;
    event.preventDefault();
    this.choose(value);
  }

  private droppedPrefab(event: DragEvent): string | undefined {
    const raw = event.dataTransfer?.getData(OMEGA_ASSET_DRAG_TYPE);
    if (!raw) return undefined;
    const asset = JSON.parse(raw) as DraggedAsset;
    if (!ReferenceChoices.isPrefab({ filename: asset.name, assetType: asset.type })) {
      console.warn(`"${asset.name}" is not a prefab.`);
      return undefined;
    }
    ReferenceSlot.rememberNames([[asset.id, asset.name.replace(/\.prefab$/i, '')]]);
    return ReferenceChoices.prefabUri(asset.id);
  }

  private droppedEntity(event: DragEvent): SceneEntity | undefined {
    const id = event.dataTransfer?.getData(OMEGA_ENTITY_DRAG_TYPE);
    const entity = id ? this.editorService.scene?.getEntitieByUuid(id) : undefined;
    if (!entity) return undefined;
    if (!ReferenceChoices.fits(this.reference, entity)) {
      console.warn(`"${entity.name}" has no ${this.reference.behaviour}.`);
      return undefined;
    }
    return entity;
  }

  private loadPrefabs(): void {
    const project = this.editorState.activeProject()?.id;
    if (!project) return;
    this.isLoading.set(true);
    this.assetService.listAssets(project).subscribe({
      next: (index) => {
        const prefabs = ReferenceChoices.prefabs(index.assets);
        ReferenceSlot.rememberNames(prefabs.map((p) => [p.id, p.name]));
        this.choices.set(prefabs);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  /** The project's prefab names, once per project, to show names in place of addresses. */
  private loadPrefabNames(): void {
    const project = this.editorState.activeProject()?.id;
    if (!project || ReferenceSlot.namesProject === project) return;
    ReferenceSlot.namesProject = project;
    ReferenceSlot.prefabNames.set(new Map());
    this.assetService.listAssets(project).subscribe({
      next: (index) => ReferenceSlot.rememberNames(ReferenceChoices.prefabs(index.assets).map((p) => [p.id, p.name])),
      error: () => (ReferenceSlot.namesProject = null),
    });
  }

  private static rememberNames(entries: [string, string][]): void {
    const names = new Map(ReferenceSlot.prefabNames());
    for (const [id, name] of entries) names.set(id, name);
    ReferenceSlot.prefabNames.set(names);
  }
}
