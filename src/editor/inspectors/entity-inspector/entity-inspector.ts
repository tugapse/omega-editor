import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { PrefabLinkService } from '@editor/assets/explorer/prefab-link.service';
import { PrefabInstances } from 'omega-game-engine';
import { FileEntry } from '@editor/assets/explorer/asset-paths';
import { EditorStateService } from '@editor/core/editor-state.service';
import { BehaviourCreatorService } from '@editor/scene/entities/behaviour-creator.service';
import { Component, Input, ChangeDetectionStrategy, ChangeDetectorRef, inject } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';

import { CommonModule } from '@angular/common';
import {
  Color,
  EntityBehaviour,
  SceneEntity,
  NumberRange,
  ClassMetadata,
  TerrainBehaviour,
  TerrainVegetationBehaviour,
  TerrainGrassBehaviour,
  TerrainPebblesBehaviour,
  TerrainOutcropsBehaviour,
  TerrainErosionBehaviour,
  ColliderBehaviour,
  RigidBodyBehaviour,
  AudioEmitterBehaviour,
  AudioListenerBehaviour,
  ParticleSystemBehaviour,
  PostProcessVolume,
  ReflectionProbe,
  SkyboxRenderer,
  SunBehaviour,
  WaterBehaviour,
  SpriteRendererBehaviour,
  SpriteAnimatorBehaviour,
  TilemapBehaviour,
  SpriteShapeBehaviour,
  WaterVolumeBehaviour,
} from 'omega-game-engine';

import { DropdownItem } from 'src/app/components/dropdown/dropdown';
import { Icon } from 'src/app/components/icon/icon';
import { Toggle } from 'src/app/components/toggle/toggle';
import { AddBehaviourMenuComponent } from '../add-behaviour-menu/add-behaviour-menu';
import { BehaviourInspector } from '../behaviour-inspector/behaviour-inspector';
import { ColorInspector } from '../color-inspector/color-inspector';
import { DefaultInspector } from '../default-inspector/default-inspector';
import { ITargetObject, ITargetProperty, ObjectInspector } from '../object-inspector/object-inspector';
import { TransformInspector } from '../transform-inspector/transform-inspector';
import { TextInputInspector } from '@editor/inspectors/controls/text-input-inspector/text-input-inspector';
import { TerrainInspector } from '@editor/terrain/inspector/terrain-inspector';
import { PhysicsInspector } from '../physics-inspector/physics-inspector';
import { AudioInspector } from '../audio-inspector/audio-inspector';
import { ParticleInspector } from '@editor/inspectors/particle-inspector/particle-inspector';
import { PostProcessInspector } from '@editor/inspectors/post-process-inspector/post-process-inspector';
import { ReflectionProbeInspector } from '@editor/inspectors/reflection-probe-inspector/reflection-probe-inspector';
import { DayCycleInspector } from '@editor/inspectors/day-cycle-inspector/day-cycle-inspector';
import { SkyInspector } from '@editor/inspectors/sky-inspector/sky-inspector';
import { WaterInspector } from '@editor/inspectors/water-inspector/water-inspector';
import { SpriteInspector } from '@editor/inspectors/sprite-inspector/sprite-inspector';
import { SpriteAnimatorInspector } from '@editor/inspectors/sprite-animator-inspector/sprite-animator-inspector';
import { TilemapInspector } from '@editor/inspectors/tilemap-inspector/tilemap-inspector';
import { SpriteShapeInspector } from '@editor/inspectors/sprite-shape-inspector/sprite-shape-inspector';
import { WaterVolumeInspector } from '@editor/inspectors/water-inspector/water-volume-inspector';
import { UiInspector } from '@editor/inspectors/ui-inspector/ui-inspector';
import { EngineBehaviourInspector } from '@editor/inspectors/engine-behaviour-inspector/engine-behaviour-inspector';
import { EntitySections } from '@editor/inspectors/entity-settings/entity-sections';
import { EntitySettings } from '@editor/inspectors/entity-settings/entity-settings';
import { RendererInspector } from '@editor/inspectors/renderer-inspector/renderer-inspector';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.inspectors.entity_inspector');

/** Behaviours that belong to a terrain and are handled by its inspector. */
const TERRAIN_PARTS = [TerrainVegetationBehaviour, TerrainGrassBehaviour, TerrainPebblesBehaviour, TerrainOutcropsBehaviour, TerrainErosionBehaviour];

/**
 * @description Inspector component responsible for displaying and allowing modification of properties
 * and behaviours of a selected SceneEntity within the editor. It handles entity-specific logic
 * such as prefab linking and terrain part management.
 */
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
    AudioInspector, WaterInspector, SpriteInspector, SpriteAnimatorInspector, TilemapInspector, SpriteShapeInspector, WaterVolumeInspector, SkyInspector, DayCycleInspector, ReflectionProbeInspector, PostProcessInspector, ParticleInspector, UiInspector,
    EntitySettings, RendererInspector, EngineBehaviourInspector,
  ],
  templateUrl: './entity-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './entity-inspector.scss',
})
export class EntityInspector extends ObjectInspector {
  protected readonly tr = tr;

  /**
   * @description Throws an error because the default change handler is not implemented for this inspector.
   */
  onDefaultChange() {
    throw new Error(tr('error.method_not_implemented'));
  }
  /**
   * @description Properties that should be excluded from the inspector display.
   * @type {string[]}
   */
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

  /**
   * @description Gets the root entity instance associated with the current entity, if it is part of a prefab.
   * @returns {SceneEntity | null} The instance root, or null if not linked.
   */
  get instanceRoot(): SceneEntity | null {
    return this.entity ? PrefabInstances.rootOf(this.entity) : null;
  }

  /**
   * @description Gets the root of the prefab copy shown in the Prefab line. This is either the linked instance root
   * or the entity itself if it is an unlinked copy.
   * @returns {SceneEntity | null} The prefab root entity, or null.
   */
  get prefabRoot(): SceneEntity | null {
    return this.instanceRoot ?? (this.entity?.prefabUri ? this.entity : null);
  }

  /**
   * @description Checks if the current entity is part of a prefab instance.
   * @returns {boolean} True if the entity has an instance root.
   */
  get isLinked(): boolean {
    return !!this.instanceRoot;
  }

  /**
   * @description Retrieves the FileEntry for the prefab associated with this entity from the Asset Explorer.
   * @returns {FileEntry | null} The corresponding file entry, or null.
   */
  get prefabFile(): FileEntry | null {
    const uri = this.prefabRoot?.prefabUri;
    const id = uri?.startsWith('asset://') ? uri.slice(8) : null;
    return id ? (this.explorer.findFile(id) ?? null) : null;
  }

  /**
   * @description Counts the overrides for the selected prefab instance, ensuring the count is only calculated once per instance root.
   */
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

  /**
   * @description Navigates the Asset Explorer to the prefab's folder and selects the prefab file.
   */
  showPrefab(): void {
    const file = this.prefabFile;
    if (!file) return;
    this.explorer.navigate(file.folder);
    this.explorer.select(file.id);
    this.editorState.footerTab.set('assets');
  }

  /**
   * @description Emits an event to select the instance root in the scene tree.
   */
  selectInstanceRoot(): void {
    const root = this.instanceRoot;
    if (root) this.sceneTreeService.onEntitySelected.emit(root);
  }

  /**
   * @description Reverts the current entity's overrides back to the original prefab definition.
   * @returns {Promise<void>} A promise that resolves when the reversion is complete.
   */
  async revertPrefab(): Promise<void> {
    const root = this.instanceRoot;
    if (!root) return;
    await this.run(() => this.links.revert(root));
  }

  /**
   * @description Applies the current entity's overrides to the original prefab definition.
   * @returns {Promise<void>} A promise that resolves when the application is complete.
   */
  async applyToPrefab(): Promise<void> {
    const root = this.instanceRoot;
    if (!root) return;
    await this.run(() => this.links.applyToPrefab(root));
  }

  /**
   * @description Unlinks the entity from its prefab source, keeping the current instance state.
   */
  unlinkPrefab(): void {
    const root = this.prefabRoot;
    if (root) this.links.unlink(root);
    this.countedFor = null;
  }

  /**
   * @description Executes an asynchronous action related to prefab operations, managing busy state and error reporting.
   * @param {() => Promise<unknown>} action The asynchronous function to execute.
   * @returns {Promise<void>} A promise that resolves when the action is finished.
   */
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

  /**
   * @description Prepares the list of properties to be displayed in the inspector based on the entity's current state.
   * @param {SceneEntity} entity The entity whose properties are to be inspected.
   */
  private prepareProperties(entity: SceneEntity) {
    if (entity) {
      const own = EntitySections.keys(entity);
      this.objectsToshow = Object.keys(entity)
        .filter((key) => this.isPropertyValid(key) && !own.has(key))
        .map((key) => this.mapProperty(entity, key));
    }
  }

  /**
   * @description Sets the target entity for the inspector, triggering property preparation and resetting prefab tracking.
   * @param {SceneEntity} entity The entity to inspect.
   */
  @Input() set targetEntity(entity: SceneEntity) {
    // Count a prefab instance's changes again each time it is shown.
    this.countedFor = null;
    this._isScene = entity.className == 'Scene';
    this.prepareProperties(entity);
    this.entity = entity;
  }

  private readonly behaviourCreator = inject(BehaviourCreatorService);

  entity?: SceneEntity | null;
  isAddBehaviourMenuOpen = false;
  availableBehaviours: ClassMetadata[] = [];
  menuX = 0;
  menuY = 0;

  /**
   * @description Constructor initializes internal mappings for enums and sets default exclusions.
   */
  constructor() {
    super();
    // scene overrides
    this.excludeProperties.push('isRunning', 'inEditMode', 'ellapsedTime');
    // A camera's aspect ratio follows the view (or its target texture).
    this.excludeProperties.push('aspectRatio');
  }

  /**
   * @description Handles changes to the entity's name property.
   * @param {any} value The new name value.
   */
  onNameChanged(value: any): void {
    if (!this.entity) return;
    if (value instanceof Event) return;
    this.entity.name = value;
    this.updateScene();
  }

  /**
   * @description Handles changes to the entity's tag property.
   * @param {any} value The new tag value.
   */
  onTagChanged(value: any): void {
    if (!this.entity) return;
    this.entity.tag = value;
  }

  /**
   * @description Overrides the standard value change handler to apply changes directly to the entity and property model.
   * @param {any} entityProperty Metadata about the entity property being changed.
   * @param {string | number | boolean} value The new value.
   */
  override onValueChanged(
    entityProperty: any,
    value: string | number | boolean,
  ): void {
    if (!this.entity || Number.isNaN(value)) return;

    this.editorService.requestCanvasResize();
    this.entity[entityProperty.key] = value;
    entityProperty.property[entityProperty.key] = value;
  }

  /**
   * @description Overrides the standard color change handler to apply the new color to the entity.
   * @param {ITargetObject} entityProperty Metadata about the entity property.
   * @param {Color} value The new color value.
   */
  override onColorChanged(entityProperty: ITargetObject, value: Color): void {
    if (!this.entity) return;
    this.entity[entityProperty.key] = value;
    // entityProperty.property[entityProperty.key] = value;
  }

  /**
   * @description Maps a raw entity property key to a structured ITargetProperty object for display in the inspector.
   * @param {SceneEntity} entity The entity containing the property.
   * @param {string} key The key of the property.
   * @returns {ITargetProperty} The structured property object.
   */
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

  /**
   * @description Determines if a property key is valid for display in the inspector, respecting private status and exclusion lists.
   * @param {string} key The property key to validate.
   * @returns {boolean} True if the property is valid for display.
   */
  protected override isPropertyValid(key: string): boolean {
    return (
      this.isNotPrivate(key) && this.excludeProperties.includes(key) == false
    );
  }

  /**
   * @description Opens the "Add Behaviour" menu when clicked on the inspector, positioning it relative to the click event.
   * @param {MouseEvent} event The mouse event object.
   */
  onAddBehaviourRequested(event: MouseEvent) {
    event.stopPropagation();
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();

    // Position directly below and right-aligned with the "+" button (clamped to viewport by the menu).
    this.menuX = rect.right - 320;
    this.menuY = rect.bottom + 4;

    this.availableBehaviours = this.behaviourCreator.kinds();
    this.isAddBehaviourMenuOpen = true;
  }

  /**
   * @description Checks if a given behaviour instance is a physics-related behaviour (Collider or RigidBody).
   * @param {EntityBehaviour} behaviour The behaviour to check.
   * @returns {boolean} True if the behaviour is physics-related.
   */
  isPhysics(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof ColliderBehaviour || behaviour instanceof RigidBodyBehaviour;
  }

  /** Whether a behaviour is a sheet of water, which has its own inspector. */
  isSprite(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof SpriteRendererBehaviour;
  }

  isSpriteAnimator(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof SpriteAnimatorBehaviour;
  }

  isTilemap(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof TilemapBehaviour;
  }

  isSpriteShape(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof SpriteShapeBehaviour;
  }

  isWater(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof WaterBehaviour;
  }

  isWaterVolume(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof WaterVolumeBehaviour;
  }

  /** Whether a behaviour is the sky, which has its own inspector. */
  isSky(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof SkyboxRenderer;
  }

  /** Whether a behaviour is the day cycle, which has its own inspector. */
  isDayCycle(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof SunBehaviour;
  }

  /** Whether a behaviour is a reflection probe, which has its own inspector. */
  isProbe(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof ReflectionProbe;
  }

  /** Whether a behaviour is a post-process volume, which has its own inspector. */
  isVolume(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof PostProcessVolume;
  }

  /** Whether a behaviour is a particle system, which has its own inspector. */
  isParticles(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof ParticleSystemBehaviour;
  }

  /** Whether a behaviour is of the interface, or text, and has the interface's inspector. */
  readonly isUi = UiInspector.shows;

  /** Whether a behaviour draws a mesh, and has the renderer's inspector. */
  readonly isRenderer = RendererInspector.shows;

  /** Whether a behaviour is one of the engine's simple ones, which share an inspector. */
  readonly isEngineBehaviour = EngineBehaviourInspector.shows;

  /** Whether a behaviour emits sound or listens, and has the audio inspector. */
  isAudio(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof AudioEmitterBehaviour || behaviour instanceof AudioListenerBehaviour;
  }

  /**
   * @description Checks if a given behaviour instance is a terrain behaviour.
   * @param {EntityBehaviour} behaviour The behaviour to check.
   * @returns {boolean} True if the behaviour is a terrain behaviour.
   */
  isTerrain(behaviour: EntityBehaviour): boolean {
    return behaviour instanceof TerrainBehaviour;
  }

  /**
   * @description Checks if a behaviour is a terrain part (e.g., grass, pebbles) and if the entity possesses a TerrainBehaviour.
   * @param {EntityBehaviour} behaviour The behaviour to check.
   * @returns {boolean} True if the behaviour is a terrain part and the entity has a TerrainBehaviour.
   */
  isTerrainPart(behaviour: EntityBehaviour): boolean {
    return TERRAIN_PARTS.some((type) => behaviour instanceof type) && !!this.entity?.getBehaviour(TerrainBehaviour);
  }

  /**
   * @description Adds a new behaviour instance to the entity based on the selected metadata.
   * @param {ClassMetadata} behaviour The metadata of the behaviour to add.
   */
  onBehaviourSelected(behaviour: ClassMetadata) {
    if (this.entity) this.behaviourCreator.add([this.entity], behaviour);
  }

  /**
   * @description Handles changes to an enum property value.
   * @param {string} key The property key.
   * @param {DropdownItem} menuItem The selected dropdown item.
   */
  override onEnumChange(key: string, menuItem: DropdownItem) {
    this.entity![key] = menuItem.value;
    this.editorService.requestCanvasResize();
  }

  /**
   * @description Handles changes to a default property value, applying it to the entity.
   * @param {ITargetProperty} item Metadata about the property being changed.
   * @param {string | number | boolean | NumberRange | Color} value The new value.
   */
  onDefaultChanged(
    item: ITargetProperty,
    value: string | number | boolean | NumberRange | Color,
  ) {
    if (value instanceof Event) return;
    this.entity![item.key] = value;
    this.editorService.requestCanvasResize();
  }
}