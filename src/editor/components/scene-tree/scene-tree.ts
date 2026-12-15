import { Component, Input, ChangeDetectionStrategy, HostListener, ElementRef, forwardRef, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Icon } from '../../../app/components/icon/icon';
import { SceneTreeService } from '../../services/scene-tree.service';
import {
  SceneEntity,
  EntityType,
  Scene,
  ObjectInstanciator,
  ClassMetadata,
  ClassType,
  TerrainBehaviour,
  Transform,
} from 'omega-game-engine';
import { EditorService } from '@editor/services/editor.service';
import { TreeNode } from './scene-node';
import { TreeNodeComponent } from './tree-node/tree-node';
import { AssetDrop, NodeDrop, TREE_NODE_HOST, TreeNodeHost } from './tree-node/tree-node-host';
import { sceneTreeCollapse } from './tree-collapse';
import { filterTree, idsBetween, ListedNode, listedNodes } from './tree-view';
import { TreeSelection } from './tree-selection';
import { EditorVisibilityService } from '@editor/services/editor-visibility.service';
import { EntityOpsService } from '@editor/services/entity-ops.service';
import { SceneDirtyService } from '@editor/services/scene-dirty.service';
import { uniqueEntityName } from '@editor/scene/entity-tree';
import { AssetPlacementService, isPlaceable } from '@editor/components/asset-explorer/asset-placement.service';
import { AssetsExplorerService } from '@editor/components/asset-explorer/assets-explorer.service';
import { OMEGA_ASSET_DRAG_TYPE } from '@editor/scene/texture-refs';
import { draggedAsset } from '@editor/components/asset-explorer/asset-drag';
import { AddBehaviourMenuComponent } from '../../components/add-behaviour-menu/add-behaviour-menu';
import { PRIMITIVES, createPrimitiveEntity } from '@editor/scene/primitive-factory';
import { createEmitterEntity } from '@editor/scene/audio-entity';
import {
  createTerrainEntity,
  newTerrainGrid,
  heightmapGrid,
  heightmapSources,
  loadHeightmapFile,
  pickHeightmapFile,
} from '@editor/scene/terrain-factory';
import { placeNewTerrain } from '@editor/scene/terrain-snap';
import { TerrainDialogService } from '@editor/services/terrain-dialog.service';
import { MenuNode } from '@editor/context-menu/context-menu.model';
import { PopupMenu } from '@editor/components/popup-menu/popup-menu';
import { SceneTreeMenuService, SceneTreeRequest } from './scene-tree-menu.service';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.scene_tree');

/**
 * @component
 * @description The main component responsible for displaying and managing the scene hierarchy tree.
 * It handles entity selection, navigation, context menus, and asset placement within the editor.
 */
@Component({
  selector: 'app-scene-tree',
  imports: [Icon, TreeNodeComponent, AddBehaviourMenuComponent, PopupMenu],
  templateUrl: './scene-tree.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './scene-tree.scss',
  // Focusable, so its shortcuts work after a click in it.
  host: { tabindex: '0' },
  // The nodes are recursive: they call the tree directly.
  providers: [{ provide: TREE_NODE_HOST, useExisting: forwardRef(() => SceneTree) }],
})
export class SceneTree implements TreeNodeHost {
  protected readonly tr = tr;

  /**
   * @input targetScene
   * @description The scene object to display in the tree. Setting this triggers tree preparation.
   * @param scene The Scene object.
   */
  @Input() public set targetScene(scene: Scene) {
    if (!scene) return;
    this.scene = scene;
    this.prepareObjects();
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly visibility = inject(EditorVisibilityService);
  private readonly ops = inject(EntityOpsService);
  /** The scene has changes that are not saved yet (Ctrl+S). */
  protected readonly dirty = inject(SceneDirtyService).dirty;

  /**
   * @constructor
   * @description Initializes services and sets up subscriptions to scene updates, selection changes, and menu requests.
   * @param sceneTreeService Service managing scene tree operations.
   * @param editorService Service managing overall editor state.
   * @param terrainDialog Service for terrain-related dialogs.
   * @param placement Service for placing assets.
   * @param explorer Service for asset browsing.
   * @param menus Service for context menu operations.
   */
  constructor(
    public sceneTreeService: SceneTreeService,
    private editorService: EditorService,
    private terrainDialog: TerrainDialogService,
    private placement: AssetPlacementService,
    private explorer: AssetsExplorerService,
    private menus: SceneTreeMenuService,
  ) {
    const destroyRef = inject(DestroyRef);
    this.editorService.onSceneUpdated.pipe(takeUntilDestroyed(destroyRef)).subscribe((scene) => {
      this.targetScene = scene;
    });
    this.editorService.onSceneLoaded.pipe(takeUntilDestroyed(destroyRef)).subscribe((scene) => {
      this.targetScene = scene;
      const entity = scene.getEntitieByUuid(this.selectedUuid);
      this.sceneTreeService.onEntitySelected.emit(entity as SceneEntity);
    });
    // The inspector, the viewport and the tree share the primary selection;
    // picking something outside the tree's selection starts a new one.
    this.sceneTreeService.onEntitySelected.pipe(takeUntilDestroyed(destroyRef)).subscribe((entity) => {
      const uuid = entity?.uuid ?? null;
      if (uuid && this.selection.has(uuid)) this.selection.primary = uuid;
      else this.selection.only(uuid);
      if (uuid) this.reveal(entity);
    });
    this.menus.requests.pipe(takeUntilDestroyed(destroyRef)).subscribe((request) => this.onRequest(request));
  }

  /**
   * @property selection
   * @description Manages the selected entity IDs, tracking primary and multiple selections.
   */
  readonly selection = new TreeSelection();

  /**
   * @getter selectedUuid
   * @description Returns the UUID of the primary selected entity (the one shown in the inspector).
   * @returns {string} The primary entity UUID, or an empty string if none is selected.
   */
  get selectedUuid(): string {
    return this.selection.primary ?? '';
  }

  /**
   * @getter selectedEntities
   * @description Returns an array of all entities currently selected, sorted by their order in the scene tree.
   * @returns {SceneEntity[]} An array of selected SceneEntity objects.
   */
  selectedEntities(): SceneEntity[] {
    const order = new Map(this.listed().map((l, i) => [l.node.id, i]));
    return this.selection
      .list()
      .map((id) => this.treeNodeMap[id])
      .filter((e): e is SceneEntity => !!e)
      .sort((a, b) => (order.get(a.uuid) ?? 1e9) - (order.get(b.uuid) ?? 1e9));
  }

  objectsToDraw: SceneEntity[] = [];
  scene!: Scene;
  sceneTreeNodes!: TreeNode<string>[];
  treeNodeMap: { [key: string]: SceneEntity } = {};

  /**
   * @property iconNames
   * @description A map linking EntityType enums to their corresponding icon names.
   */
  readonly iconNames: { [key: string]: string } = {
    [EntityType.STATIC]: 'fa-object-group',
    [EntityType.CAMERA]: 'fa-camera',
    [EntityType.LIGHT_AMBIENT]: 'fa-circle-half-stroke',
    [EntityType.LIGHT_DIRECTIONAL]: 'fa-sun',
    [EntityType.LIGHT_POINT]: 'fa-lightbulb',
    [EntityType.LIGHT_SPOT]: 'fa-traffic-light',
    [EntityType.SCENE]: 'fa-bank',
  };

  /**
   * @method refreshTree
   * @description Forces a recalculation and redraw of the scene tree based on the current scene state.
   */
  refreshTree() {
    this.prepareObjects();
  }

  /**
   * @method onBodyDragOver
   * @description Handles the drag over event on the tree body, allowing asset drop detection.
   * @param event The DragEvent object.
   */
  onBodyDragOver(event: DragEvent): void {
    if (event.dataTransfer?.types.includes(OMEGA_ASSET_DRAG_TYPE)) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    }
  }

  /**
   * @method onBodyDrop
   * @description Handles dropping an asset onto empty space in the tree, placing it at the scene root.
   * @param event The DragEvent object.
   * @returns {Promise<void>} A promise that resolves after asset placement.
   */
  async onBodyDrop(event: DragEvent): Promise<void> {
    const asset = draggedAsset(event);
    if (!asset) return;
    event.preventDefault();
    await this.placeAsset(asset.id, undefined);
  }

  /**
   * @method placeAsset
   * @description Places a specified asset into the scene, optionally under a given parent transform.
   * @param assetId The ID of the asset to place.
   * @param parent The transform of the desired parent entity, or undefined for scene root.
   * @returns {Promise<void>} A promise that resolves when placement is complete or fails.
   */
  private async placeAsset(assetId: string, parent: Transform | null | undefined): Promise<void> {
    const file = this.explorer.findFile(assetId);
    if (!file || !isPlaceable(file)) {
      this.explorer.notify(tr('error.asset_drop_invalid'), 'error');
      return;
    }
    try {
      await this.placement.place(file, parent);
      if (!/\.prefab$/i.test(file.name)) await this.explorer.refresh();
    } catch (err) {
      this.explorer.notify(tr('error.asset_add_failed', { name: file.name, error_message: (err as Error).message }), 'error');
    }
  }

  /**
   * @method prepareObjects
   * @description Scans the current scene, builds the entity map, determines the hierarchy, and constructs the tree node list.
   * This must be called whenever the scene changes.
   */
  prepareObjects() {
    if (!this.scene) return;
    // Entities made at run time by others (a terrain's chunks) are not listed.
    const sceneObjects = this.scene.objects.filter((o) => !o.transient);
    this.treeNodeMap = sceneObjects.reduce((acc, curr) => {
      return { ...acc, [curr.uuid]: curr };
    }, {});
    const rootObjects = [
      ...sceneObjects.filter((e) => !e.transform.parent?.parentEntity),
    ];
    const childObjects: { [key: string]: SceneEntity[] } = {};

    sceneObjects.forEach((ob) => {
      if (ob.transform.parent) {
        if (ob.transform.parent.parentEntity) {
          const key = ob.transform.parent.parentEntity.uuid;
          const parentList: SceneEntity[] = (childObjects[key] =
            childObjects[key] || []);
          parentList.push(ob);
        }
      }
    });
    const nodes = this.createNodeListFromObjectArray(rootObjects, childObjects);
    this.objectsToDraw = rootObjects;
    this.sceneTreeNodes = nodes;
    this.selection.keepOnly((id) => !!this.treeNodeMap[id]);
    this.refreshShown();
  }

  /**
   * @method createNodeListFromObjectArray
   * @description Recursively converts an array of SceneEntities into a structured array of TreeNode objects.
   * @param objs Array of SceneEntity objects at the current level.
   * @param childObjectsMap Map containing children grouped by their parent's UUID.
   * @returns {TreeNode<string>[]} The resulting list of tree nodes.
   */
  protected createNodeListFromObjectArray(
    objs: SceneEntity[],
    childObjectsMap: { [key: string]: SceneEntity[] },
  ) {
    const result: TreeNode<string>[] = [];

    for (const elm of objs) {
      const node: TreeNode<string> = {
        icon: this.iconNames[elm.entityType],
        name: elm.name,
        id: elm.uuid,
        object: elm.uuid,
        prefabUri: elm.prefabUri || undefined,
        inactive: !elm.active,
      };
      const child = childObjectsMap[elm.uuid];
      if (child?.length > 0) {
        node.children = this.createNodeListFromObjectArray(
          child,
          childObjectsMap,
        );
      }
      result.push(node);
    }

    return result;
  }

  // ---- TreeNodeHost (called by the nodes) ----

  /**
   * @getter forceExpanded
   * @description Returns true if the tree is currently filtered (i.e., the search query is not empty).
   * @returns {boolean} True if the tree is filtered.
   */
  get forceExpanded(): boolean {
    return !!this.query.trim();
  }

  renamingId: string | null = null;

  /**
   * @method isSelected
   * @description Checks if a given entity ID is currently selected.
   * @param id The UUID of the entity to check.
   * @returns {boolean} True if the entity is selected.
   */
  isSelected(id: string): boolean {
    return this.selection.has(id);
  }

  /**
   * @method isCollapsed
   * @description Checks if a specific node is collapsed according to the scene tree collapse state.
   * @param node The TreeNode object to check.
   * @returns {boolean} True if the node is collapsed.
   */
  isCollapsed(node: TreeNode<string>): boolean {
    return sceneTreeCollapse.isCollapsed(node);
  }

  /**
   * @method toggleCollapsed
   * @description Toggles the collapsed state of a given node.
   * @param node The TreeNode object whose state is to be toggled.
   */
  toggleCollapsed(node: TreeNode<string>): void {
    sceneTreeCollapse.toggle(node);
  }

  /**
   * @method isHidden
   * @description Checks if an entity is hidden based on the editor's visibility settings.
   * @param id The UUID of the entity.
   * @returns {boolean} True if the entity is hidden.
   */
  isHidden(id: string): boolean {
    return this.visibility.isHidden(id);
  }

  /**
   * @method isLocked
   * @description Checks if an entity is locked based on the editor's visibility settings.
   * @param id The UUID of the entity.
   * @returns {boolean} True if the entity is locked.
   */
  isLocked(id: string): boolean {
    return this.visibility.isLocked(id);
  }

  /**
   * @method toggleHidden
   * @description Toggles the hidden state of an entity.
   * @param node The TreeNode object representing the entity.
   */
  toggleHidden(node: TreeNode<string>): void {
    const entity = this.treeNodeMap[node.id];
    if (entity) this.visibility.toggleHidden(entity);
  }

  /**
   * @method toggleLocked
   * @description Toggles the locked state of an entity.
   * @param node The TreeNode object representing the entity.
   */
  toggleLocked(node: TreeNode<string>): void {
    const entity = this.treeNodeMap[node.id];
    if (entity) this.visibility.toggleLocked(entity);
  }

  /**
   * @method nodeClicked
   * @description Handles a click event on a tree node, managing selection logic (single, toggle, range).
   * @param node The TreeNode object that was clicked.
   * @param event The MouseEvent object.
   */
  nodeClicked(node: TreeNode<string>, event: MouseEvent): void {
    this.focusTree();
    if (event.ctrlKey || event.metaKey) this.selection.toggle(node.id);
    else if (event.shiftKey && this.selection.anchor) {
      this.selection.range(idsBetween(this.listed(), this.selection.anchor, node.id), node.id);
    } else this.selection.only(node.id);
    this.emitPrimary();
  }

  /**
   * @method nodeDoubleClicked
   * @description Handles a double-click on a tree node, selecting it and focusing it in the viewport.
   * @param node The TreeNode object that was double-clicked.
   */
  nodeDoubleClicked(node: TreeNode<string>): void {
    this.selection.only(node.id);
    this.emitPrimary();
    const entity = this.treeNodeMap[node.id];
    if (entity) this.editorService.focusEntity(entity);
  }

  /**
   * @method nodeContextMenu
   * @description Handles the right-click event to display the context menu for the selected entity(ies).
   * @param node The TreeNode object under the cursor.
   * @param event The MouseEvent object.
   */
  nodeContextMenu(node: TreeNode<string>, event: MouseEvent): void {
    const entity = this.treeNodeMap[node.id];
    if (!entity || !this.scene) return;
    this.focusTree();
    if (!this.selection.has(node.id)) {
      this.selection.only(node.id);
      this.emitPrimary();
    }
    const items = this.menus.build({ entity, entities: this.selectedEntities(), scene: this.scene });
    this.contextMenu = items.length ? { x: event.clientX, y: event.clientY, items } : null;
  }

  /**
   * @method nodeDeleted
   * @description Handles the deletion of a node, removing the entity and associated menu entries if selected.
   * @param node The TreeNode object to delete.
   */
  nodeDeleted(node: TreeNode<string>): void {
    const entity = this.treeNodeMap[node.id];
    if (!entity) return;
    void this.menus.remove(this.selection.has(node.id) ? this.selectedEntities() : [entity]);
  }

  /**
   * @method nodeDropped
   * @description Handles moving a selected entity (or the dragged entity) to a new location relative to a target node.
   * @param drop The NodeDrop event containing details about the drag and drop operation.
   */
  nodeDropped({ draggedNode, targetNode, dropPosition }: NodeDrop<string>): void {
    const dragged = this.treeNodeMap[draggedNode.id];
    const target = this.treeNodeMap[targetNode.id];
    if (!dragged || !target) return;
    const moving = this.selection.has(dragged.uuid) ? this.selectedEntities() : [dragged];
    this.menus.move(moving, target, dropPosition);
  }

  /**
   * @method assetDropped
   * @description Handles dropping an asset onto an entity node, placing the asset either inside or next to the entity.
   * @param drop The AssetDrop event containing asset and target node information.
   * @returns {Promise<void>} A promise that resolves after asset placement.
   */
  async assetDropped(drop: AssetDrop<string>): Promise<void> {
    const target = this.treeNodeMap[drop.targetNode.id];
    if (!target) return;
    const parent = drop.dropPosition === 'inside' ? target.transform : target.transform.parent;
    await this.placeAsset(drop.assetId, parent ?? null);
  }

  /**
   * @method renameDone
   * @description Finalizes a renaming operation on a node, applying the new name to the entity.
   * @param node The TreeNode object that was renamed.
   * @param name The new name provided by the user, or null if cancelled.
   */
  renameDone(node: TreeNode<string>, name: string | null): void {
    if (this.renamingId !== node.id) return;
    this.renamingId = null;
    const entity = this.treeNodeMap[node.id];
    if (entity && name !== null) this.menus.rename(entity, name);
    this.focusTree();
  }

  // ---- Keyboard ----

  /**
   * @hostListener
   * @method onKeyDown
   * @description Global keydown listener for handling keyboard shortcuts within the tree component.
   * @param event The KeyboardEvent object.
   */
  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if ((event.target as HTMLElement | null)?.closest('input, textarea, [contenteditable="true"]')) return;
    const mod = event.ctrlKey || event.metaKey;
    if (!mod && !event.altKey && this.onPlainKey(event)) {
      event.preventDefault();
      return;
    }
    if (!mod || event.altKey) return;
    const key = event.key.toLowerCase();
    const selected = this.selectedEntities();
    const primary = this.treeNodeMap[this.selectedUuid] ?? null;
    let handled = true;
    if (key === 'z' && event.shiftKey) void this.menus.redo();
    else if (key === 'z') void this.menus.undo();
    else if (key === 'y') void this.menus.redo();
    else if (event.shiftKey) handled = false;
    else if (key === 'c') void this.menus.copy(selected);
    else if (key === 'x') void this.menus.cut(selected);
    else if (key === 'd') void this.menus.duplicate(selected);
    else if (key === 'v') void this.menus.paste(primary);
    else if (key === 'f') this.focusSearch();
    else handled = false;
    if (handled) event.preventDefault();
  }

  /**
   * @method onPlainKey
   * @description Handles keyboard events that do not require Ctrl/Alt modifiers, such as navigation and renaming.
   * @param event The KeyboardEvent object.
   * @returns {boolean} True if the key event was handled by this method.
   */
  private onPlainKey(event: KeyboardEvent): boolean {
    switch (event.key) {
      case 'ArrowUp':
      case 'ArrowDown':
        this.step(event.key === 'ArrowUp' ? -1 : 1, event.shiftKey);
        return true;
      case 'ArrowLeft':
      case 'ArrowRight':
        if (event.shiftKey) return false;
        this.openOrClose(event.key === 'ArrowRight');
        return true;
      case 'F2': {
        const entity = this.treeNodeMap[this.selectedUuid];
        if (entity) this.startRename(entity);
        return !!entity;
      }
      case 'Delete':
        if (event.shiftKey) return false;
        void this.menus.remove(this.selectedEntities());
        return true;
      case 'Escape':
        if (!this.query) return false;
        this.setQuery('');
        return true;
    }
    return false;
  }

  /**
   * @method step
   * @description Moves the selection up or down the list, optionally extending the selection range.
   * @param delta The direction of the step (-1 for up, 1 for down).
   * @param extend Whether to extend the selection range instead of just moving to the next item.
   */
  private step(delta: number, extend: boolean): void {
    const listed = this.listed();
    if (!listed.length) return;
    const at = listed.findIndex((l) => l.node.id === this.selection.primary);
    const next = listed[at < 0 ? (delta > 0 ? 0 : listed.length - 1) : Math.max(0, Math.min(listed.length - 1, at + delta))];
    if (extend && this.selection.anchor) this.selection.range(idsBetween(listed, this.selection.anchor, next.node.id), next.node.id);
    else this.selection.only(next.node.id);
    this.emitPrimary();
  }

  /**
   * @method openOrClose
   * @description Navigates the tree based on arrow keys: opens a node, closes a node, or moves to a parent.
   * @param open True to open the node (move to first child), false to close the node (move to parent).
   */
  private openOrClose(open: boolean): void {
    const listed = this.listed();
    const current = listed.find((l) => l.node.id === this.selection.primary);
    if (!current) return;
    const node = current.node;
    const collapsed = !this.forceExpanded && sceneTreeCollapse.isCollapsed(node);
    if (open) {
      if (!node.children?.length) return;
      if (collapsed) sceneTreeCollapse.set(node.id, false);
      else this.selectOnly(node.children[0].id);
    } else if (node.children?.length && !collapsed && !this.forceExpanded) {
      sceneTreeCollapse.set(node.id, true);
    } else if (current.parentId) {
      this.selectOnly(current.parentId);
    }
  }

  /**
   * @method selectOnly
   * @description Sets the selection to a single specified entity ID and emits the primary selection change.
   * @param id The UUID of the entity to select.
   */
  private selectOnly(id: string): void {
    this.selection.only(id);
    this.emitPrimary();
  }

  // ---- Search ----

  /**
   * @property query
   * @description The current search string used to filter the visible nodes in the tree.
   */
  query = '';
  /**
   * @property shownNodes
   * @description The filtered list of TreeNode objects currently displayed in the tree view.
   */
  shownNodes: TreeNode<string>[] = [];

  /**
   * @method setQuery
   * @description Updates the search query and refreshes the visible nodes.
   * @param value The new search string.
   */
  setQuery(value: string): void {
    this.query = value;
    this.refreshShown();
  }

  /**
   * @method refreshShown
   * @description Recalculates the list of visible nodes based on the current search query.
   */
  private refreshShown(): void {
    this.shownNodes = filterTree(this.sceneTreeNodes ?? [], this.query);
  }

  /**
   * @method focusSearch
   * @description Focuses the search input element within the tree component.
   */
  private focusSearch(): void {
    const input = this.host.nativeElement.querySelector<HTMLInputElement>('.tree-search input');
    input?.focus();
    input?.select();
  }

  /**
   * @method onSearchKey
   * @description Handles keyboard events while the search input is active, allowing navigation from search to list.
   * @param event The KeyboardEvent object.
   */
  onSearchKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.setQuery('');
      this.focusTree();
    } else if (event.key === 'ArrowDown' || event.key === 'Enter') {
      // From the search box into the list.
      event.preventDefault();
      this.focusTree();
      if (!this.selection.primary || !this.listed().some((l) => l.node.id === this.selection.primary)) this.step(1, false);
    }
  }

  // ---- Helpers ----

  /**
   * @method listed
   * @description Returns the list of nodes currently visible in the tree, respecting collapse states.
   * @returns {ListedNode<string>[]} An array of nodes that are visible and ordered correctly.
   */
  private listed(): ListedNode<string>[] {
    return listedNodes(this.shownNodes, (n) => !this.forceExpanded && sceneTreeCollapse.isCollapsed(n));
  }

  /**
   * @method emitPrimary
   * @description Notifies external systems (Inspector, Viewport) about the current primary selection.
   * Also triggers a canvas resize request if an entity is selected.
   */
  private emitPrimary(): void {
    const entity = this.selection.primary ? this.treeNodeMap[this.selection.primary] : undefined;
    this.sceneTreeService.onEntitySelected.emit(entity as SceneEntity);
    if (entity) setTimeout(() => this.editorService.requestCanvasResize(), 30);
  }

  /**
   * @method reveal
   * @description Scrolls the row corresponding to the given entity into view, ensuring all parent nodes are expanded.
   * @param entity The SceneEntity to reveal.
   */
  private reveal(entity: SceneEntity): void {
    for (let p = entity.transform.parent?.parentEntity; p; p = p.transform.parent?.parentEntity) {
      sceneTreeCollapse.set(p.uuid, false);
    }
    setTimeout(() => {
      const row = this.host.nativeElement.querySelector(`[id="${CSS.escape(entity.uuid)}"]`);
      row?.scrollIntoView({ block: 'nearest' });
    });
  }

  /**
   * @method focusTree
   * @description Ensures the tree component has focus, especially if the user clicks outside of it.
   */
  private focusTree(): void {
    if (!this.host.nativeElement.contains(document.activeElement) || document.activeElement?.tagName === 'INPUT') {
      this.host.nativeElement.focus({ preventScroll: true });
    }
  }

  /**
   * @method startRename
   * @description Initiates the renaming process for a selected entity, setting the renaming ID and focusing the tree.
   * @param entity The entity to rename.
   */
  private startRename(entity: SceneEntity): void {
    this.selection.only(entity.uuid);
    this.emitPrimary();
    this.reveal(entity);
    this.renamingId = entity.uuid;
  }

  /**
   * @method onRequest
   * @description Handles requests coming from context menus or other parts of the editor.
   * @param request The SceneTreeRequest object containing the action details.
   */
  private onRequest(request: SceneTreeRequest): void {
    if (request.kind === 'rename') this.startRename(request.entity);
    else this.openAddMenu(request.x, request.y, request.parent);
  }

  /**
   * @property contextMenu
   * @description Holds the state of the currently open context menu (position and items).
   */
  contextMenu: { x: number; y: number; items: MenuNode[] } | null = null;

  /**
   * @method closeContextMenu
   * @description Closes the context menu if the provided menu matches the currently open one.
   * @param menu The menu object to check against the current state.
   */
  closeContextMenu(menu: { x: number; y: number; items: MenuNode[] }) {
    if (this.contextMenu === menu) this.contextMenu = null;
  }

  isAddEntityMenuOpen = false;
  availableEntities: ClassMetadata[] = [];
  menuX = 0;
  menuY = 0;

  /**
   * @property addParent
   * @description Stores the entity that the next newly created entity should be parented under.
   */
  private addParent: SceneEntity | null = null;

  /**
   * @method onSceneTreeAddNewRequested
   * @description Opens the "Add Entity" menu at the position of the button that triggered it.
   * @param event The MouseEvent object.
   */
  onSceneTreeAddNewRequested(event: MouseEvent) {
    event.stopPropagation();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    // Slightly below the button.
    this.openAddMenu(rect.left, rect.bottom + 5, null);
  }

  /**
   * @method openAddMenu
   * @description Opens the entity creation menu at the specified coordinates, setting the potential parent.
   * @param x The X coordinate for the menu.
   * @param y The Y coordinate for the menu.
   * @param parent The parent entity for the new object, or null for scene root.
   */
  private openAddMenu(x: number, y: number, parent: SceneEntity | null) {
    this.addParent = parent;
    this.menuY = y;
    this.menuX = x;
    const hiddenentities = ['SceneEntity', tr('title.scene')];
    const registered = ObjectInstanciator.getMetadata([
      ClassType.Entity,
      ClassType.Light,
    ]).filter((meta) => !hiddenentities.includes(meta.name));
    this.availableEntities = [
      ...this.builtInEntities.map((b) => b.metadata),
      ...registered,
    ];
    this.isAddEntityMenuOpen = true;
  }

  /**
   * @property builtInEntities
   * @description A predefined list of entities that the editor always offers, including primitives and terrain types.
   */
  private readonly builtInEntities: {
    metadata: ClassMetadata;
    /** Null when the user gives up (e.g. cancels a file picker). */
    create: () => SceneEntity | null | Promise<SceneEntity | null>;
  }[] = [
    {
      metadata: {
        name: tr('label.empty_object'),
        type: ClassType.Entity,
        path: 'Built-in',
        description: tr('label.empty_object_description'),
      },
      create: () => SceneEntity.instanciate(this.uniqueEntityName(tr('label.empty_object'))),
    },
    ...PRIMITIVES.map((primitive) => ({
      metadata: {
        name: primitive.name,
        type: ClassType.Entity,
        path: tr('label.primitives'),
        description: primitive.description,
      },
      create: () =>
        createPrimitiveEntity(
          this.editorService.gl,
          primitive,
          this.uniqueEntityName(primitive.name),
        ),
    })),
    {
      metadata: {
        name: tr('label.sound_emitter'),
        type: ClassType.Entity,
        path: tr('label.sound'),
        description: tr('label.sound_emitter_description'),
      },
      create: () => createEmitterEntity(this.uniqueEntityName(tr('label.sound_emitter'))),
    },
    {
      metadata: {
        name: tr('label.terrain'),
        type: ClassType.Entity,
        path: tr('label.terrain'),
        description: tr('label.terrain_description'),
      },
      create: () => this.createFlatTerrain(),
    },
    {
      metadata: {
        name: tr('label.terrain_heightmap'),
        type: ClassType.Entity,
        path: tr('label.terrain'),
        description: tr('label.terrain_heightmap_description'),
      },
      create: () => this.createTerrainFromHeightmap(),
    },
  ];

  /**
   * @method besideOtherTerrains
   * @description Places a new terrain entity adjacent to existing terrains rather than overlapping them.
   * @param entity The newly created terrain entity.
   * @returns {SceneEntity} The entity after placement adjustment.
   */
  private besideOtherTerrains(entity: SceneEntity): SceneEntity {
    placeNewTerrain(entity, this.scene.objects);
    return entity;
  }

  /**
   * @method createFlatTerrain
   * @description Prompts the user for terrain options and creates a flat terrain entity.
   * @returns {Promise<SceneEntity | null>} The created terrain entity, or null if cancelled.
   */
  private async createFlatTerrain(): Promise<SceneEntity | null> {
    const options = await this.terrainDialog.ask();
    if (!options) return null;
    const entity = createTerrainEntity(this.editorService.gl, this.uniqueEntityName(tr('label.terrain')), newTerrainGrid(options));
    return this.besideOtherTerrains(entity);
  }

  /**
   * @method createTerrainFromHeightmap
   * @description Prompts the user to select a heightmap file, loads it, and creates a terrain entity from the data.
   * @returns {Promise<SceneEntity | null>} The created terrain entity, or null if cancelled or an error occurs.
   */
  private async createTerrainFromHeightmap(): Promise<SceneEntity | null> {
    const file = await pickHeightmapFile();
    if (!file) return null;
    try {
      const answer = await this.terrainDialog.askHeightmap(await loadHeightmapFile(file));
      if (!answer) return null;
      const { loaded, options } = answer;
      const entity = createTerrainEntity(this.editorService.gl, this.uniqueEntityName(tr('label.terrain')), heightmapGrid(loaded, options));
      const terrain = entity.getBehaviour(TerrainBehaviour);
      if (terrain) heightmapSources.set(terrain, { loaded, options });
      return this.besideOtherTerrains(entity);
    } catch (err) {
      console.error('[terrain] The heightmap could not be read.', err);
      return null;
    }
  }

  /**
   * @method uniqueEntityName
   * @description Generates a unique name for an entity based on a base name, ensuring it doesn't conflict with existing names in the scene.
   * @param base The base name for the entity.
   * @returns {string} A guaranteed unique entity name.
   */
  private uniqueEntityName(base: string): string {
    return uniqueEntityName(this.scene.objects.map((e) => e.name), base);
  }

  /**
   * @method onEntitySelected
   * @description Handles the creation of a new entity when a metadata type is selected from the "Add Entity" menu.
   * @param entityMetadata The metadata describing the entity type to create.
   */
  async onEntitySelected(entityMetadata: ClassMetadata) {
    if (!this.scene) return;
    const builtIn = this.builtInEntities.find(
      (b) => b.metadata === entityMetadata,
    );
    // The menu closes first: a built-in may wait for a file picker.
    this.isAddEntityMenuOpen = false;
    const instance = builtIn
      ? await builtIn.create()
      : ObjectInstanciator.instanciateObjectFromJsonData<SceneEntity>(
          entityMetadata.name,
          ['New ' + entityMetadata.name],
        );
    const parent = this.addParent;
    this.addParent = null;
    if (instance) {
      this.scene.addEntity(instance);
      if (parent && this.scene.objects.includes(parent)) instance.transform.setParent(parent.transform);
      await this.ops.added(instance, tr('label.history_create', { name: instance.name }));
    }
    // The menu's search box had the focus: the tree takes it back for its shortcuts.
    this.host.nativeElement.focus({ preventScroll: true });
  }

  /**
   * @method inspectScene
   * @description Allows the scene itself to trigger a selection event, typically used when the scene object is selected.
   * @param arg0 The Scene object.
   */
  inspectScene(arg0: Scene) {
    this.sceneTreeService.onEntitySelected.emit(this.scene as SceneEntity);
  }
}