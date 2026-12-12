
import { Component, Input, ChangeDetectionStrategy, HostListener } from '@angular/core';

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
import { AssetDrop, TreeNodeComponent } from './tree-node/tree-node';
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
import { SceneTreeMenuService } from './scene-tree-menu.service';
import { removeEntityTree } from '@editor/scene/entity-tree';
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
})
export class SceneTree {
  protected readonly tr = tr;

  @Input() public set targetScene(scene: Scene) {
    if (!scene) return;
    this.scene = scene;
    this.prepareObjects();
  }

  constructor(
    public sceneTreeService: SceneTreeService,
    private editorService: EditorService,
    private terrainDialog: TerrainDialogService,
    private placement: AssetPlacementService,
    private explorer: AssetsExplorerService,
    private menus: SceneTreeMenuService,
  ) {
    this.editorService.onSceneUpdated.subscribe((scene) => {
      this.targetScene = scene;
    });
    this.editorService.onSceneLoaded.subscribe((scene) => {
      this.targetScene = scene;

      const entity = scene.getEntitieByUuid(this.selectedUuid);
      this.sceneTreeService.onEntitySelected.emit(entity);
    });
    this.sceneTreeService.onEntitySelected.subscribe((entity) => {
      this.selectedUuid = entity?.uuid;
    });
  }

  objectsToDraw: SceneEntity[] = [];
  scene!: Scene;
  selectedUuid!: string;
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

  toggleObj(obj: SceneEntity, event: Event) {
    event.preventDefault();
    obj.show = !obj.show;
  }

  entitySelected(entity: SceneEntity, event: MouseEvent) {
    if (entity.uuid == (event.target! as any).id) {
      this.selectedUuid = entity.uuid;
      this.sceneTreeService.onEntitySelected.emit(entity);
      setTimeout(() => this.editorService.requestCanvasResize(), 30);
    }
  }

  refreshTree() {
    this.prepareObjects();
  }

  /** A prefab or model from the Asset Explorer dropped on an entity: placed inside it, or next to it. */
  async handleAssetDropped(drop: AssetDrop<string>): Promise<void> {
    const target = this.treeNodeMap[drop.targetNode.id];
    if (!target) return;
    const parent = drop.dropPosition === 'inside' ? target.transform : target.transform.parent;
    await this.placeAsset(drop.assetId, parent ?? null);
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

  /**
   * Applies a drop to the scene itself (parent and order), then rebuilds the
   * tree from it. Nodes are matched by entity uuid, never by name.
   */
  handleNodeDropped(event: {
    draggedNode: TreeNode<string>;
    targetNode: TreeNode<string>;
    dropPosition: 'above' | 'below' | 'inside';
  }) {
    const { draggedNode, targetNode, dropPosition } = event;
    const dragged = this.treeNodeMap[draggedNode.id];
    const target = this.treeNodeMap[targetNode.id];
    if (!this.scene || !dragged || !target || dragged === target) return;
    // An entity can't move under one of its own descendants.
    if (this.isDescendantOf(target, dragged)) return;

    const newParent = dropPosition === 'inside' ? target.transform : target.transform.parent;
    if (dragged.transform.parent !== newParent) {
      dragged.transform.setParent(newParent ?? null);
    }

    // Sibling order follows the scene's object order.
    if (dropPosition !== 'inside') {
      const objects = this.scene.objects;
      objects.splice(objects.indexOf(dragged), 1);
      const targetIndex = objects.indexOf(target);
      objects.splice(dropPosition === 'above' ? targetIndex : targetIndex + 1, 0, dragged);
    }

    this.editorService.onSceneUpdated.emit(this.scene);
  }

  private isDescendantOf(entity: SceneEntity, ancestor: SceneEntity): boolean {
    for (let t = entity.transform.parent; t; t = t.parent) {
      if (t === ancestor.transform) return true;
    }
    return false;
  }

  onNodeDeleted(node: TreeNode<string>) {
    if (!this.scene) return;
    const entity = this.treeNodeMap[node.id];
    if (entity) {
      removeEntityTree(this.scene, entity);
      this.editorService.onSceneUpdated.emit(this.scene);
      if (this.selectedUuid === node.id) {
        this.selectedUuid = '';
        this.sceneTreeService.onEntitySelected.emit(undefined as any);
      }
    }
  }


  /** Ctrl+C / Ctrl+X on the selected entity; Ctrl+V pastes into it (or at the top without one). */
  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
    if ((event.target as HTMLElement | null)?.closest('input, textarea, [contenteditable="true"]')) return;
    const key = event.key.toLowerCase();
    if (key !== 'c' && key !== 'x' && key !== 'v' && key !== 'd') return;
    event.preventDefault();
    const selected = this.treeNodeMap[this.selectedUuid] ?? null;
    if (key === 'c') this.menus.copy(selected);
    else if (key === 'x') this.menus.cut(selected);
    else if (key === 'd') void this.menus.duplicate(selected);
    else void this.menus.paste(selected);
  }

  /** The open context menu, if any. */
  contextMenu: { x: number; y: number; items: MenuNode[] } | null = null;

  /** Right-click on an entity: the options registered for it. */
  onNodeContextMenu({ node, event }: { node: TreeNode<string>; event: MouseEvent }) {
    const entity = this.treeNodeMap[node.id];
    if (!entity || !this.scene) return;
    const items = this.menus.build({ entity, scene: this.scene });
    this.contextMenu = items.length ? { x: event.clientX, y: event.clientY, items } : null;
  }

  /** Only the menu that asked closes (an older one may close after a new one opened). */
  closeContextMenu(menu: { x: number; y: number; items: MenuNode[] }) {
    if (this.contextMenu === menu) this.contextMenu = null;
  }

  /** Double-click: select it and frame it in the viewport. */
  onNodeFocused(node: TreeNode<string>) {
    const entity = this.treeNodeMap[node.id];
    if (entity) this.editorService.focusEntity(entity);
  }

  onNodeSelected(node: TreeNode<string>) {
    console.debug('Scene tree selected ', node);
    this.selectedUuid = node.id;
    const entity = this.treeNodeMap[this.selectedUuid];
    if (entity) {
      this.sceneTreeService.onEntitySelected.emit(entity);
      setTimeout(() => this.editorService.requestCanvasResize(), 30);
    } else {
    }
  }

  isAddEntityMenuOpen = false;
  availableEntities: ClassMetadata[] = [];
  menuX = 0;
  menuY = 0;

  onSceneTreeAddNewRequested(event: MouseEvent) {
    event.stopPropagation();
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();

    // Position slightly below the button
    this.menuY = rect.bottom + 5;
    this.menuX = rect.left;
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
    const names = new Set(this.scene.objects.map((e) => e.name));
    if (!names.has(base)) return base;
    let i = 1;
    while (names.has(`${base} (${i})`)) i++;
    return `${base} (${i})`;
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
    if (instance) {
      this.scene.addEntity(instance);
      this.editorService.onSceneUpdated.emit(this.scene);
      this.sceneTreeService.onEntitySelected.emit(instance);
    }
  }

  inspectScene(arg0: Scene) {
    this.sceneTreeService.onEntitySelected.emit(this.scene as SceneEntity);
  }
}
