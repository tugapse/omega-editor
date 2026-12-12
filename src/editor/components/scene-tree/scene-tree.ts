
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

  /** The selected entity ids; the primary one is what the inspector shows. */
  readonly selection = new TreeSelection();

  /** The primary selection (the inspector's entity). */
  get selectedUuid(): string {
    return this.selection.primary ?? '';
  }

  /** The selected entities in screen order. */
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

  readonly iconNames: { [key: string]: string } = {
    [EntityType.STATIC]: 'fa-object-group',
    [EntityType.CAMERA]: 'fa-camera',
    [EntityType.LIGHT_AMBIENT]: 'fa-circle-half-stroke',
    [EntityType.LIGHT_DIRECTIONAL]: 'fa-sun',
    [EntityType.LIGHT_POINT]: 'fa-lightbulb',
    [EntityType.LIGHT_SPOT]: 'fa-traffic-light',
    [EntityType.SCENE]: 'fa-bank',
  };

  refreshTree() {
    this.prepareObjects();
  }

  onBodyDragOver(event: DragEvent): void {
    if (event.dataTransfer?.types.includes(OMEGA_ASSET_DRAG_TYPE)) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    }
  }

  /** Dropped on empty space in the tree: placed at the top of the scene, in front of the camera. */
  async onBodyDrop(event: DragEvent): Promise<void> {
    const asset = draggedAsset(event);
    if (!asset) return;
    event.preventDefault();
    await this.placeAsset(asset.id, undefined);
  }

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

  /** Every node shown open: while the tree is filtered. */
  get forceExpanded(): boolean {
    return !!this.query.trim();
  }

  renamingId: string | null = null;

  isSelected(id: string): boolean {
    return this.selection.has(id);
  }

  isCollapsed(node: TreeNode<string>): boolean {
    return sceneTreeCollapse.isCollapsed(node);
  }

  toggleCollapsed(node: TreeNode<string>): void {
    sceneTreeCollapse.toggle(node);
  }

  isHidden(id: string): boolean {
    return this.visibility.isHidden(id);
  }

  isLocked(id: string): boolean {
    return this.visibility.isLocked(id);
  }

  toggleHidden(node: TreeNode<string>): void {
    const entity = this.treeNodeMap[node.id];
    if (entity) this.visibility.toggleHidden(entity);
  }

  toggleLocked(node: TreeNode<string>): void {
    const entity = this.treeNodeMap[node.id];
    if (entity) this.visibility.toggleLocked(entity);
  }

  /** Click: selects it; Ctrl+click adds or takes it out; Shift+click selects the range from the last click. */
  nodeClicked(node: TreeNode<string>, event: MouseEvent): void {
    this.focusTree();
    if (event.ctrlKey || event.metaKey) this.selection.toggle(node.id);
    else if (event.shiftKey && this.selection.anchor) {
      this.selection.range(idsBetween(this.listed(), this.selection.anchor, node.id), node.id);
    } else this.selection.only(node.id);
    this.emitPrimary();
  }

  /** Double-click: select it and frame it in the viewport. */
  nodeDoubleClicked(node: TreeNode<string>): void {
    this.selection.only(node.id);
    this.emitPrimary();
    const entity = this.treeNodeMap[node.id];
    if (entity) this.editorService.focusEntity(entity);
  }

  /** Right-click on an entity: the options registered for it (and the rest of the selection). */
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

  /** The ✕ on a row: deletes that entity (and the rest of the selection, when it is in it). */
  nodeDeleted(node: TreeNode<string>): void {
    const entity = this.treeNodeMap[node.id];
    if (!entity) return;
    void this.menus.remove(this.selection.has(node.id) ? this.selectedEntities() : [entity]);
  }

  /** A dragged entity (with the rest of the selection, when it is in it) moves inside or next to the target. */
  nodeDropped({ draggedNode, targetNode, dropPosition }: NodeDrop<string>): void {
    const dragged = this.treeNodeMap[draggedNode.id];
    const target = this.treeNodeMap[targetNode.id];
    if (!dragged || !target) return;
    const moving = this.selection.has(dragged.uuid) ? this.selectedEntities() : [dragged];
    this.menus.move(moving, target, dropPosition);
  }

  /** A prefab or model from the Asset Explorer dropped on an entity: placed inside it, or next to it. */
  async assetDropped(drop: AssetDrop<string>): Promise<void> {
    const target = this.treeNodeMap[drop.targetNode.id];
    if (!target) return;
    const parent = drop.dropPosition === 'inside' ? target.transform : target.transform.parent;
    await this.placeAsset(drop.assetId, parent ?? null);
  }

  renameDone(node: TreeNode<string>, name: string | null): void {
    if (this.renamingId !== node.id) return;
    this.renamingId = null;
    const entity = this.treeNodeMap[node.id];
    if (entity && name !== null) this.menus.rename(entity, name);
    this.focusTree();
  }

  // ---- Keyboard ----

  /**
   * Arrows move the selection (Shift extends it; ← / → close and open),
   * F2 renames, Delete deletes, Ctrl+C / X / V / D copy, cut, paste into the
   * selection and duplicate, Ctrl+Z / Y undo and redo, Ctrl+F searches.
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

  /** Keys without Ctrl / Alt; true when one was used. */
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

  /** ↑ / ↓: the row above or below the last one picked; with Shift the selection grows to it. */
  private step(delta: number, extend: boolean): void {
    const listed = this.listed();
    if (!listed.length) return;
    const at = listed.findIndex((l) => l.node.id === this.selection.primary);
    const next = listed[at < 0 ? (delta > 0 ? 0 : listed.length - 1) : Math.max(0, Math.min(listed.length - 1, at + delta))];
    if (extend && this.selection.anchor) this.selection.range(idsBetween(listed, this.selection.anchor, next.node.id), next.node.id);
    else this.selection.only(next.node.id);
    this.emitPrimary();
  }

  /** →: opens the node, or goes to its first child; ←: closes it, or goes to its parent. */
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

  private selectOnly(id: string): void {
    this.selection.only(id);
    this.emitPrimary();
  }

  // ---- Search ----

  /** Only the entities whose name has this (and the ones above them) are listed. */
  query = '';
  /** The nodes on screen: all of them, or those that match the search. */
  shownNodes: TreeNode<string>[] = [];

  setQuery(value: string): void {
    this.query = value;
    this.refreshShown();
  }

  private refreshShown(): void {
    this.shownNodes = filterTree(this.sceneTreeNodes ?? [], this.query);
  }

  private focusSearch(): void {
    const input = this.host.nativeElement.querySelector<HTMLInputElement>('.tree-search input');
    input?.focus();
    input?.select();
  }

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

  /** The rows on screen, top to bottom. */
  private listed(): ListedNode<string>[] {
    return listedNodes(this.shownNodes, (n) => !this.forceExpanded && sceneTreeCollapse.isCollapsed(n));
  }

  /** Tells the inspector and the viewport about the primary selection. */
  private emitPrimary(): void {
    const entity = this.selection.primary ? this.treeNodeMap[this.selection.primary] : undefined;
    this.sceneTreeService.onEntitySelected.emit(entity as SceneEntity);
    if (entity) setTimeout(() => this.editorService.requestCanvasResize(), 30);
  }

  /** Opens the nodes above the entity and scrolls its row into view. */
  private reveal(entity: SceneEntity): void {
    for (let p = entity.transform.parent?.parentEntity; p; p = p.transform.parent?.parentEntity) {
      sceneTreeCollapse.set(p.uuid, false);
    }
    setTimeout(() => {
      const row = this.host.nativeElement.querySelector(`[id="${CSS.escape(entity.uuid)}"]`);
      row?.scrollIntoView({ block: 'nearest' });
    });
  }

  private focusTree(): void {
    if (!this.host.nativeElement.contains(document.activeElement) || document.activeElement?.tagName === 'INPUT') {
      this.host.nativeElement.focus({ preventScroll: true });
    }
  }

  private startRename(entity: SceneEntity): void {
    this.selection.only(entity.uuid);
    this.emitPrimary();
    this.reveal(entity);
    this.renamingId = entity.uuid;
  }

  private onRequest(request: SceneTreeRequest): void {
    if (request.kind === 'rename') this.startRename(request.entity);
    else this.openAddMenu(request.x, request.y, request.parent);
  }

  /** The open context menu, if any. */
  contextMenu: { x: number; y: number; items: MenuNode[] } | null = null;

  /** Only the menu that asked closes (an older one may close after a new one opened). */
  closeContextMenu(menu: { x: number; y: number; items: MenuNode[] }) {
    if (this.contextMenu === menu) this.contextMenu = null;
  }

  isAddEntityMenuOpen = false;
  availableEntities: ClassMetadata[] = [];
  menuX = 0;
  menuY = 0;

  /** Where the next entity from the "+" menu goes (null: at the top of the scene). */
  private addParent: SceneEntity | null = null;

  onSceneTreeAddNewRequested(event: MouseEvent) {
    event.stopPropagation();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    // Slightly below the button.
    this.openAddMenu(rect.left, rect.bottom + 5, null);
  }

  /** The "+" menu at (x, y); what is picked goes under `parent`. */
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
   * Entries the editor always offers in the "+" menu, before the entities
   * registered in the engine. Each one builds its entity directly.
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

  /** A new terrain goes against the ones in the scene instead of over them. */
  private besideOtherTerrains(entity: SceneEntity): SceneEntity {
    placeNewTerrain(entity, this.scene.objects);
    return entity;
  }

  /** Asks for the chunks in a popup and builds a flat terrain of them. */
  private async createFlatTerrain(): Promise<SceneEntity | null> {
    const options = await this.terrainDialog.ask();
    if (!options) return null;
    const entity = createTerrainEntity(this.editorService.gl, this.uniqueEntityName(tr('label.terrain')), newTerrainGrid(options));
    return this.besideOtherTerrains(entity);
  }

  /** Asks for a heightmap (the picker opens from the menu click), then how it becomes a terrain, and builds it. */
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

  /** "Empty Object", then "Empty Object (1)", "Empty Object (2)"... */
  private uniqueEntityName(base: string): string {
    return uniqueEntityName(this.scene.objects.map((e) => e.name), base);
  }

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

  inspectScene(arg0: Scene) {
    this.sceneTreeService.onEntitySelected.emit(this.scene as SceneEntity);
  }
}
