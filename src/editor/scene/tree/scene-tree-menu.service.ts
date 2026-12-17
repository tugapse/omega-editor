import { inject, Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { Camera, Scene, SceneEntity, PrefabInstances } from 'omega-game-engine';
import { ContextMenuRegistry, MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { EditorService } from '@editor/core/editor.service';
import { EntityClipboardService } from '@editor/scene/entities/entity-clipboard.service';
import { EntityOpsService } from '@editor/scene/entities/entity-ops.service';
import { SceneTreeService } from '@editor/scene/tree/scene-tree.service';
import { SceneHistoryService } from '@editor/scene/history/scene-history.service';
import { ToastService } from '@editor/shell/toast/toast.service';
import { PrefabLinkService } from '@editor/assets/explorer/prefab-link.service';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { scoped } from '../../../i18n/i18n';
import { TextureRefs } from '@editor/assets/texture-refs';

const tr = scoped('editor.scene_tree.menu');

/**
 * @interface SceneTreeMenuContext
 * @description Contextual data provided when the Scene Tree's context menu is opened.
 */
export interface SceneTreeMenuContext {
  /** The entity right-clicked. */
  entity: SceneEntity;
  /** What the options act on: the selection when the entity is in it, else the entity alone. */
  entities: SceneEntity[];
  scene: Scene;
}

/**
 * @type {SceneTreeRequest}
 * @description Defines the types of requests the Scene Tree service can handle internally, such as renaming or creating children.
 */
export type SceneTreeRequest =
  | { kind: 'rename'; entity: SceneEntity }
  | { kind: 'create-child'; parent: SceneEntity; x: number; y: number }
  | { kind: 'add-behaviour'; entities: SceneEntity[]; x: number; y: number };

/** Who answers for the selection. */
export interface TreeSelectionSource {
  selectedEntities(): SceneEntity[];
  primaryEntity(): SceneEntity | null;
}

/**
 * @class SceneTreeMenuService
 * @description Manages all context menu interactions and actions for the Scene Tree component. It registers built-in menu items and handles operations like copy, paste, duplication, and prefab management.
 * @injectable
 * @providesIn 'root'
 */
@Injectable({ providedIn: 'root' })
export class SceneTreeMenuService {
  /** Registry for defining and building the context menu nodes. */
  readonly registry = new ContextMenuRegistry<SceneTreeMenuContext>();
  /** Subject used to dispatch internal requests to the Scene Tree component (e.g., rename, create child). */
  readonly requests = new Subject<SceneTreeRequest>();

  /** The Scene Tree while it is on screen: it knows the whole selection. */
  tree: TreeSelectionSource | null = null;
  /** The last entity picked anywhere, for when the tree is hidden. */
  private lastPicked: SceneEntity | null = null;

  private readonly editorService = inject(EditorService);
  private readonly clipboard = inject(EntityClipboardService);
  private readonly ops = inject(EntityOpsService);
  private readonly history = inject(SceneHistoryService);
  private readonly toast = inject(ToastService);
  private readonly links = inject(PrefabLinkService);
  private readonly explorer = inject(AssetsExplorerService);

  /**
   * @constructor
   * Initializes the service and registers all default context menu actions.
   */
  constructor() {
    inject(SceneTreeService).onEntitySelected.subscribe((entity) => (this.lastPicked = entity ?? null));
    this.registerBuiltIns();
  }

  /**
   * Builds the array of MenuNode objects based on the provided context.
   * @param context The context containing the entity, selected entities, and the scene.
   * @returns An array of MenuNode objects to be displayed in the context menu.
   */
  build(context: SceneTreeMenuContext): MenuNode[] {
    return this.registry.build(context);
  }

  /** What is selected, in the tree's order. */
  selectedEntities(): SceneEntity[] {
    if (this.tree) return this.tree.selectedEntities();
    const entity = this.primaryEntity();
    return entity ? [entity] : [];
  }

  /** The selected entity shown in the inspector. */
  primaryEntity(): SceneEntity | null {
    if (this.tree) return this.tree.primaryEntity();
    const entity = this.lastPicked;
    return entity && this.editorService.scene?.objects.includes(entity) ? entity : null;
  }

  /** The same rows for what is selected now; empty without a selection. */
  buildForSelection(): MenuNode[] {
    const entities = this.selectedEntities();
    const scene = this.editorService.scene;
    return scene && entities.length ? this.build({ entity: this.primaryEntity() ?? entities[0], entities, scene }) : [];
  }

  /** There is something to paste. */
  canPaste(): boolean {
    return this.clipboard.hasEntity();
  }

  // ---- Actions (menu and shortcuts) ----

  /**
   * Copies the specified entities to the clipboard.
   * @param entities The entities to copy.
   * @returns A promise that resolves when the copy operation is complete.
   */
  async copy(entities: SceneEntity[]): Promise<void> {
    if (!entities.length) return this.toast.show(tr('status.select_to_copy'));
    this.clipboard.set(await this.ops.take(entities), false);
    this.toast.show(this.many(entities, 'status.copied', 'status.copied_many'));
  }

  /**
   * Cuts the specified entities, removing them from the scene and placing them in the clipboard.
   * @param entities The entities to cut.
   * @returns A promise that resolves when the cut operation is complete.
   */
  async cut(entities: SceneEntity[]): Promise<void> {
    if (!entities.length) return this.toast.show(tr('status.select_to_cut'));
    const label = this.many(entities, 'label.history_cut', 'label.history_cut_many');
    this.clipboard.set(await this.ops.take(entities), true);
    await this.ops.remove(entities, label);
    this.toast.show(this.many(entities, 'status.cut', 'status.cut_many'));
  }

  /**
   * Pastes copied entities either as a child of the specified parent or at the root of the scene.
   * @param parent The parent entity under which to paste, or null/undefined to paste at the root.
   * @returns A promise that resolves when the paste operation is complete.
   */
  async paste(parent: SceneEntity | null | undefined): Promise<void> {
    if (!this.clipboard.hasEntity()) return this.toast.show(tr('status.nothing_to_paste'));
    try {
      const { snapshots, keepIds } = this.clipboard.take();
      const roots = await this.ops.insert(snapshots, parent ?? null, keepIds, tr('label.history_paste'));
      if (!roots.length) return;
      const name = roots.length === 1 ? roots[0].name : String(roots.length);
      this.toast.show(
        parent
          ? tr(roots.length === 1 ? 'status.pasted_into' : 'status.pasted_into_many', { name, count: roots.length, parent: parent.name })
          : tr(roots.length === 1 ? 'status.pasted' : 'status.pasted_many', { name, count: roots.length }),
      );
    } catch (err) {
      console.error('[scene tree] Paste failed.', err);
      this.toast.show(tr('error.paste_failed'));
    }
  }

  /**
   * Duplicates the specified entities, creating copies in the scene.
   * @param entities The entities to duplicate.
   * @returns A promise that resolves when the duplication operation is complete.
   */
  async duplicate(entities: SceneEntity[]): Promise<void> {
    if (!entities.length) return this.toast.show(tr('status.select_to_duplicate'));
    try {
      const roots = await this.ops.duplicate(entities, this.many(entities, 'label.history_duplicate', 'label.history_duplicate_many'));
      if (roots.length === 1) this.toast.show(tr('status.duplicated', { name: entities[0].name, copy: roots[0].name }));
      else if (roots.length) this.toast.show(tr('status.duplicated_many', { count: roots.length }));
    } catch (err) {
      console.error('[scene tree] Duplicate failed.', err);
      this.toast.show(tr('error.duplicate_failed'));
    }
  }

  /**
   * Deletes the specified entities and all their descendants from the scene.
   * @param entities The entities to remove.
   * @returns A promise that resolves when the removal operation is complete.
   */
  async remove(entities: SceneEntity[]): Promise<void> {
    if (!entities.length) return this.toast.show(tr('status.select_to_delete'));
    const label = this.many(entities, 'label.history_delete', 'label.history_delete_many');
    const count = await this.ops.remove(entities, label);
    if (count) this.toast.show(this.many(entities, 'status.deleted', 'status.deleted_many') + ' ' + tr('status.undo_hint'));
  }

  /**
   * Renames a single entity.
   * @param entity The entity to rename.
   * @param name The new name for the entity.
   */
  rename(entity: SceneEntity, name: string): void {
    const trimmed = name.trim();
    if (!trimmed || trimmed === entity.name) return;
    this.ops.rename(entity, trimmed, tr('label.history_rename', { name: entity.name }));
  }

  /**
   * Moves entities relative to a target entity (above, below, or inside).
   * @param entities The entities to move.
   * @param target The target entity for the move operation.
   * @param position Specifies where the entities should be moved relative to the target ('above', 'below', or 'inside').
   */
  move(entities: SceneEntity[], target: SceneEntity, position: 'above' | 'below' | 'inside'): void {
    this.ops.move(entities, target, position, this.many(entities, 'label.history_move', 'label.history_move_many'));
  }

  /**
   * Moves the specified entities to the root level of the scene.
   * @param entities The entities to move to the root.
   */
  moveToRoot(entities: SceneEntity[]): void {
    const moved = this.ops.move(entities, null, 'inside', this.many(entities, 'label.history_move', 'label.history_move_many'));
    if (moved) this.toast.show(this.many(entities, 'status.moved_to_root', 'status.moved_to_root_many'));
  }

  /**
   * Creates a new, empty child entity under the specified parent entity.
   * @param parent The parent entity under which the new child will be created.
   * @returns A promise that resolves when the creation operation is complete.
   */
  async createEmptyChild(parent: SceneEntity): Promise<void> {
    const scene = this.editorService.scene;
    if (!scene) return;
    const entity = SceneEntity.instanciate(tr('label.empty_child_name'));
    scene.addEntity(entity);
    entity.transform.setParent(parent.transform);
    await this.ops.added(entity, tr('label.history_create', { name: entity.name }));
  }

  /**
   * Undoes the last recorded action in the scene history.
   * @returns A promise that resolves when the undo operation is complete.
   */
  async undo(): Promise<void> {
    try {
      const entry = await this.history.undo();
      this.toast.show(entry ? tr('status.undone', { label: entry.label }) : tr('status.nothing_to_undo'));
    } catch (err) {
      console.error('[scene tree] Undo failed.', err);
      this.toast.show(tr('error.undo_failed'));
    }
  }

  /**
   * Redoes the last undone action in the scene history.
   * @returns A promise that resolves when the redo operation is complete.
   */
  async redo(): Promise<void> {
    try {
      const entry = await this.history.redo();
      this.toast.show(entry ? tr('status.redone', { label: entry.label }) : tr('status.nothing_to_redo'));
    } catch (err) {
      console.error('[scene tree] Redo failed.', err);
      this.toast.show(tr('error.undo_failed'));
    }
  }

  // ---- Prefab instances ----

  /**
   * Opens the asset explorer to the source file of a prefab instance.
   * @param root The root entity of the prefab instance.
   */
  private openPrefab(root: SceneEntity): void {
    const id = TextureRefs.assetId(root.prefabUri);
    const file = id ? this.explorer.findFile(id) : null;
    if (!file) return this.toast.show(tr('error.prefab_not_found'));
    void this.explorer.openScene(file);
  }

  /**
   * Executes a prefab-related action with error handling and toast notification.
   * @param action The asynchronous function representing the prefab action.
   * @param done The success message string for the toast.
   * @returns A promise that resolves when the action is complete.
   */
  private async prefabAction(action: () => Promise<unknown>, done: string): Promise<void> {
    try {
      await action();
      this.toast.show(done);
    } catch (err) {
      console.error('[scene tree] Prefab action failed.', err);
      this.toast.show(tr('error.prefab_failed'));
    }
  }

  /**
   * Generates a localized string indicating whether one or multiple entities were affected by an action.
   * @param entities An array of entities involved.
   * @param one The string to use when only one entity is present.
   * @param more The string to use when multiple entities are present.
   * @returns The localized string.
   */
  private many(entities: SceneEntity[], one: string, more: string): string {
    return entities.length === 1 ? tr(one, { name: entities[0].name }) : tr(more, { count: entities.length });
  }

  /** Where a popup about an entity opens: under its row. */
  private below(entity: SceneEntity): { x: number; y: number } {
    const row = document.getElementById(entity.uuid)?.getBoundingClientRect();
    return { x: row?.left ?? 0, y: row?.bottom ?? 0 };
  }

  /**
   * Registers all the default, built-in context menu items and shortcuts for the Scene Tree.
   * @private
   */
  private registerBuiltIns(): void {
    const r = this.registry;
    const single = ({ entities }: SceneTreeMenuContext) => entities.length === 1;
    r.register({
      id: 'rename',
      path: tr('label.rename'),
      icon: 'fa-pen',
      shortcut: 'F2',
      order: 5,
      visible: single,
      run: ({ entity }) => this.requests.next({ kind: 'rename', entity }),
    });
    r.register({ id: 'copy', path: tr('label.copy'), icon: 'fa-copy', shortcut: 'Ctrl+C', order: 10, separatorBefore: true, run: ({ entities }) => this.copy(entities) });
    r.register({ id: 'cut', path: tr('label.cut'), icon: 'fa-scissors', shortcut: 'Ctrl+X', order: 15, run: ({ entities }) => this.cut(entities) });
    r.register({
      id: 'paste-as-child',
      path: tr('label.paste_as_child'),
      icon: 'fa-paste',
      shortcut: 'Ctrl+V',
      order: 20,
      enabled: () => this.clipboard.hasEntity(),
      run: ({ entity }) => this.paste(entity),
    });
    r.register({ id: 'duplicate', path: tr('label.duplicate'), icon: 'fa-clone', shortcut: 'Ctrl+D', order: 30, run: ({ entities }) => this.duplicate(entities) });

    r.register({
      id: 'create-child',
      path: tr('label.create_child'),
      icon: 'fa-plus',
      order: 32,
      separatorBefore: true,
      visible: single,
      run: ({ entity }) => this.requests.next({ kind: 'create-child', parent: entity, ...this.below(entity) }),
    });
    r.register({
      id: 'create-empty-child',
      path: tr('label.create_empty_child'),
      icon: 'fa-object-group',
      order: 34,
      visible: single,
      run: ({ entity }) => this.createEmptyChild(entity),
    });
    r.register({
      id: 'add-behaviour',
      path: tr('label.add_behaviour'),
      icon: 'fa-puzzle-piece',
      order: 35,
      run: ({ entity, entities }) => this.requests.next({ kind: 'add-behaviour', entities, ...this.below(entity) }),
    });
    r.register({
      id: 'move-to-root',
      path: tr('label.move_to_root'),
      icon: 'fa-arrow-turn-up',
      order: 36,
      visible: ({ entities }) => entities.some((e) => !!e.transform.parent?.parentEntity),
      run: ({ entities }) => this.moveToRoot(entities),
    });

    r.setGroupIcon(tr('label.prefab'), 'fa-cubes');
    const instance = ({ entity, entities }: SceneTreeMenuContext) => (entities.length === 1 ? PrefabInstances.rootOf(entity) : null);
    r.register({
      id: 'prefab-open',
      path: `${tr('label.prefab')}/${tr('label.prefab_open')}`,
      icon: 'fa-up-right-from-square',
      order: 40,
      separatorBefore: true,
      visible: (c) => !!instance(c),
      run: (c) => this.openPrefab(instance(c)!),
    });
    r.register({
      id: 'prefab-select-root',
      path: `${tr('label.prefab')}/${tr('label.prefab_select_root')}`,
      icon: 'fa-arrow-up',
      order: 41,
      visible: (c) => !!instance(c) && instance(c) !== c.entity,
      run: (c) => this.ops.select(instance(c)!),
    });
    r.register({
      id: 'prefab-apply',
      path: `${tr('label.prefab')}/${tr('label.prefab_apply')}`,
      icon: 'fa-upload',
      order: 42,
      visible: (c) => !!instance(c),
      run: (c) => this.prefabAction(() => this.links.applyToPrefab(instance(c)!), tr('status.prefab_applied')),
    });
    r.register({
      id: 'prefab-revert',
      path: `${tr('label.prefab')}/${tr('label.prefab_revert')}`,
      icon: 'fa-rotate-left',
      order: 43,
      visible: (c) => !!instance(c),
      run: (c) => this.prefabAction(() => this.links.revert(instance(c)!), tr('status.prefab_reverted')),
    });
    r.register({
      id: 'prefab-unlink',
      path: `${tr('label.prefab')}/${tr('label.prefab_unlink')}`,
      icon: 'fa-link-slash',
      order: 44,
      separatorBefore: true,
      visible: (c) => !!instance(c) && PrefabInstances.is(instance(c)),
      run: (c) => this.prefabAction(async () => this.links.unlink(instance(c)!), tr('status.prefab_unlinked')),
    });

    r.setGroupIcon(tr('label.camera'), 'fa-camera');
    r.register({
      id: 'camera-align-with-view',
      path: `${tr('label.camera')}/${tr('label.align_with_view')}`,
      icon: 'fa-crosshairs',
      order: 50,
      separatorBefore: true,
      visible: ({ entity, entities }) => entities.length === 1 && entity instanceof Camera,
      run: ({ entity }) => this.editorService.alignWithView(entity),
    });

    r.register({
      id: 'delete',
      path: tr('label.delete'),
      icon: 'fa-trash',
      shortcut: 'Delete',
      order: 90,
      separatorBefore: true,
      run: ({ entities }) => this.remove(entities),
    });
  }
}