import { AssetsExplorerService } from '@editor/components/asset-explorer/assets-explorer.service';
import { PrefabLinkService } from '@editor/components/asset-explorer/prefab-link.service';
import { prefabInstanceRoot } from 'omega-game-engine';
import { makeMainCamera } from '@editor/scene/game-view';
import { FileEntry } from '@editor/components/asset-explorer/asset-paths';
import { EditorStateService } from '@editor/services/editor-state.service';
import { Component, Input, ChangeDetectionStrategy, ChangeDetectorRef, inject } from '@angular/core';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';

import { CommonModule } from '@angular/common';
import {
  Camera,
  CameraType,
  Color,
  EntityBehaviour,
  SceneEntity,
  NumberRange,
  ObjectInstanciator,
  ClassMetadata,
  ClassType,
  TerrainBehaviour,
  TerrainVegetationBehaviour,
  TerrainGrassBehaviour,
  TerrainPebblesBehaviour,
  TerrainOutcropsBehaviour,
  TerrainErosionBehaviour,
  ColliderBehaviour,
  RigidBodyBehaviour,
} from 'omega-game-engine';

import { DropdownItem } from 'src/app/components/dropdown/dropdown';
import { Icon } from 'src/app/components/icon/icon';
import { Toggle } from 'src/app/components/toggle/toggle';
import { AddBehaviourMenuComponent } from '../../components/add-behaviour-menu/add-behaviour-menu';
import { BehaviourInspector } from '../behaviour-inspector/behaviour-inspector';
import { ColorInspector } from '../color-inspector/color-inspector';
import { DefaultInspector } from '../default-inspector/default-inspector';
import {
  ITargetObject,
  ITargetProperty,
  ObjectInspector,
} from '../object-inspector/object-inspector';
import { TransformInspector } from '../transform-inspector/transform-inspector';
import { TextInputInspector } from '@editor/components/inspector-components/text-input-inspector/text-input-inspector';
import { TerrainInspector } from '../terrain-inspector/terrain-inspector';
import { PhysicsInspector } from '../physics-inspector/physics-inspector';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.inspectors.entity_inspector');

/** Behaviours that belong to a terrain and are handled by its inspector. */
const TERRAIN_PARTS = [TerrainVegetationBehaviour, TerrainGrassBehaviour, TerrainPebblesBehaviour, TerrainOutcropsBehaviour, TerrainErosionBehaviour];
/** Their registered names (class names are minified in production builds). */
const TERRAIN_PART_NAMES = new Set(['TerrainVegetationBehaviour', 'TerrainGrassBehaviour', 'TerrainPebblesBehaviour', 'TerrainOutcropsBehaviour', 'TerrainErosionBehaviour']);

@Component({
  selector: 'editor-entity-inspector',
  imports: [
    InpectorTogglePanel,
    TransformInspector,
    ObjectInspector,
    BehaviourInspector,
    Toggle,
    Icon,
    AddBehaviourMenuComponent,
    CommonModule,
    DefaultInspector,
    TextInputInspector,
    TerrainInspector,
    PhysicsInspector,
  ],
  templateUrl: './entity-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './entity-inspector.scss',
})
export class EntityInspector extends ObjectInspector {
  protected readonly tr = tr;

  onDefaultChange() {
    throw new Error(tr('error.method_not_implemented'));
  }
  @Input() excludeProperties = [
    'name',
    'active',
    'updateInEditor',
    'transient',
    'entityType',
    'show',
    'tag',
    'destroyed',
    'behaviours',
    'scene',
    'gl',
    'prefabUri',
    'prefabIds',
    'prefabOverrides',
    'prefabHash',
  ];
  private explorer = inject(AssetsExplorerService);
  private editorState = inject(EditorStateService);

  private links = inject(PrefabLinkService);
  private cdrPrefab = inject(ChangeDetectorRef);
  /** Overrides of the selected instance (null: not counted yet or prefab unreadable). */
  prefabOverrideCount: number | null = null;
  prefabBusy = false;
  private countedFor: SceneEntity | null = null;

  /** The linked instance the entity is part of (itself or an ancestor), or null. */
  get instanceRoot(): SceneEntity | null {
    return this.entity ? prefabInstanceRoot(this.entity) : null;
  }

  /** The root of the prefab copy shown in the Prefab line: a linked instance, or an unlinked copy's root. */
  get prefabRoot(): SceneEntity | null {
    return this.instanceRoot ?? (this.entity?.prefabUri ? this.entity : null);
  }

  get isLinked(): boolean {
    return !!this.instanceRoot;
  }

  /** The prefab's file in the explorer, or null. */
  get prefabFile(): FileEntry | null {
    const uri = this.prefabRoot?.prefabUri;
    const id = uri?.startsWith('asset://') ? uri.slice(8) : null;
    return id ? (this.explorer.findFile(id) ?? null) : null;
  }

  /** Counts the overrides once per selected instance. */
  countOverrides(): void {
    const root = this.instanceRoot;
    if (root === this.countedFor) return;
    this.countedFor = root;
    this.prefabOverrideCount = null;
    if (!root) return;
    this.links.overrideCount(root).then((n) => {
      if (this.countedFor !== root) return;
      this.prefabOverrideCount = n;
      this.cdrPrefab.markForCheck();
    });
  }

  /** Shows the prefab in the Asset Explorer (docked tab). */
  showPrefab(): void {
    const file = this.prefabFile;
    if (!file) return;
    this.explorer.navigate(file.folder);
    this.explorer.select(file.id);
    this.editorState.footerTab.set('assets');
  }

  selectInstanceRoot(): void {
    const root = this.instanceRoot;
    if (root) this.sceneTreeService.onEntitySelected.emit(root);
  }

  async revertPrefab(): Promise<void> {
    const root = this.instanceRoot;
    if (!root) return;
    await this.run(() => this.links.revert(root));
  }

  async applyToPrefab(): Promise<void> {
    const root = this.instanceRoot;
    if (!root) return;
    await this.run(() => this.links.applyToPrefab(root));
  }

  /** Forgets where the entities came from (they stay as they are). */
  unlinkPrefab(): void {
    const root = this.prefabRoot;
    if (root) this.links.unlink(root);
    this.countedFor = null;
  }

  private async run(action: () => Promise<unknown>): Promise<void> {
    this.prefabBusy = true;
    this.cdrPrefab.markForCheck();
    try {
      await action();
    } catch (err) {
      this.explorer.notify(tr('error.prefab_operation_failed', { value1: (err as Error)?.message ?? err }), 'error');
    } finally {
      this.prefabBusy = false;
      this.countedFor = null;
      this.cdrPrefab.markForCheck();
    }
  }
  objectsToshow: ITargetProperty[] = [];
  _isScene = false;

  private prepareProperties(entity: SceneEntity) {
    if (entity) {
      this.objectsToshow = Object.keys(entity)
        .filter(this.isPropertyValid.bind(this))
        .map((key) => this.mapProperty(entity, key));
    }
  }

  @Input() set targetEntity(entity: SceneEntity) {
    // Count a prefab instance's changes again each time it is shown.
    this.countedFor = null;
    this._isScene = entity.className == 'Scene';
    this.prepareProperties(entity);
    this.entity = entity;
  }

  entity?: SceneEntity | null;
  isAddBehaviourMenuOpen = false;
  availableBehaviours: ClassMetadata[] = [];
  menuX = 0;
  menuY = 0;

  constructor() {
    super();
    this._enums['cameraType'] = this.convertEnumToObject(CameraType);
    // scene overrides
    this.excludeProperties.push('isRunning', 'inEditMode', 'ellapsedTime');
    // A camera's aspect ratio follows the view (or its target texture).
    this.excludeProperties.push('aspectRatio');
  }

  onNameChanged(value: any): void {
    if (!this.entity) return;
    if (value instanceof Event) return;
    this.entity.name = value;
    this.updateScene();
  }

  onTagChanged(value: any): void {
    if (!this.entity) return;
    this.entity.tag = value;
  }

  override onValueChanged(
    entityProperty: any,
    value: string | number | boolean,
  ): void {
    if (!this.entity || Number.isNaN(value)) return;

    this.editorService.requestCanvasResize();
    this.entity[entityProperty.key] = value;
    entityProperty.property[entityProperty.key] = value;
  }

  override onColorChanged(entityProperty: ITargetObject, value: Color): void {
    if (!this.entity) return;
    this.entity[entityProperty.key] = value;
    // entityProperty.property[entityProperty.key] = value;
  }

  private mapProperty(entity: SceneEntity, key: string): ITargetProperty {
    const isEnum = !!this._enums[key];

    const type = isEnum ? 'enum' : this.getObjectType(entity[key]);
    const property = entity[key];

    return {
      key,
      type,
      property: isEnum ? this._enums[key] : property,
      value: property,
    };
  }

  protected override isPropertyValid(key: string): boolean {
    return (
      this.isNotPrivate(key) && this.excludeProperties.includes(key) == false
    );
  }

  onAddBehaviourRequested(event: MouseEvent) {
    event.stopPropagation();
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();

    // Position directly below and right-aligned with the "+" button (clamped to viewport by the menu).
    this.menuX = rect.right - 320;
    this.menuY = rect.bottom + 4;

    this.availableBehaviours = ObjectInstanciator.getMetadata([
      ClassType.EntityBehaviour,
      ClassType.RenderBehaviour,
    ]).filter(
      (b) => b.name !== 'EntityBehaviour' && b.name !== 'RenderBehaviour' && !TERRAIN_PART_NAMES.has(b.name),
    ) as ClassMetadata[];
    this.isAddBehaviourMenuOpen = true;
  }

  isPhysics(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof ColliderBehaviour || behaviour instanceof RigidBodyBehaviour;
  }

  isTerrain(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof TerrainBehaviour;
  }

  /**
   * A terrain's companions (trees, grass, pebbles, outcrops, erosion) are
   * edited, added and removed in the terrain's own inspector: not listed
   * again as behaviours.
   */
  isTerrainPart(behaviour: EntityBehaviour): boolean {
    return TERRAIN_PARTS.some((type) => behaviour instanceof type) && !!this.entity?.getBehaviour(TerrainBehaviour);
  }

  onBehaviourSelected(behaviour: ClassMetadata) {
    if (!this.entity) return;
    const instance = ObjectInstanciator.instanciateObjectFromJsonData(
      behaviour.name,
      [this.editorService.gl],
    );
    if (instance) {
      this.entity.addBehaviour(instance as EntityBehaviour);
      this.editorService.onSceneUpdated.emit(this.editorService.scene);
    }
  }

  override onEnumChange(key: string, menuItem: DropdownItem) {
    this.entity![key] = menuItem.value;
    this.editorService.requestCanvasResize();
  }

  onDefaultChanged(
    item: ITargetProperty,
    value: string | number | boolean | NumberRange | Color,
  ) {
    if (value instanceof Event) return;
    this.entity![item.key] = value;
    // One main camera per scene: marking this one unmarks the others.
    if (item.key === 'isMain' && value === true && this.entity instanceof Camera && this.entity.scene) {
      makeMainCamera(this.entity.scene.objects, this.entity);
    }
    this.editorService.requestCanvasResize();
  }
}
