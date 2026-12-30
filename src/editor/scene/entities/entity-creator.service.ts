import { inject, Injectable } from '@angular/core';
import { BuiltinTextures, Camera, ClassMetadata, ClassType, ObjectInstanciator, SceneEntity, SpotLight, TerrainBehaviour } from 'omega-game-engine';
import { PRIMITIVES, PrimitiveFactory } from '@editor/scene/entities/primitive-factory';
import { scoped } from '../../../i18n/i18n';
import { EditorService } from '@editor/core/editor.service';
import { EntityOpsService } from './entity-ops.service';
import { TerrainDialogService } from '@editor/terrain/creation/terrain-dialog.service';
import { heightmapSources, HeightmapTerrain } from '@editor/terrain/heightmap/heightmap-terrain';
import { HeightmapFileService } from '@editor/terrain/heightmap/heightmap-file.service';
import { TerrainFactory } from '@editor/terrain/creation/terrain-factory';
import { TerrainGuideService } from '@editor/terrain/guide/terrain-guide.service';
import { TerrainPlacement } from '@editor/terrain/creation/terrain-placement';
import { AudioEntities } from '@editor/scene/entities/audio-entities';
import { UiEntitiesService } from '@editor/ui/entities/ui-entities.service';
import { UI_KINDS } from '@editor/ui/entities/ui-kinds';
import { ParticleEntities } from '@editor/scene/entities/particle-entities';
import { PARTICLE_PRESETS } from '@editor/scene/entities/particle-presets';
import { ProbeEntities } from '@editor/scene/entities/probe-entities';
import { VolumeEntities } from '@editor/scene/entities/volume-entities';
import { WaterEntities } from '@editor/scene/entities/water-entities';
import { FrontPlacement } from '@editor/scene/entities/front-placement';
import { EntityTree } from '@editor/scene/entities/entity-tree';
import { SpriteDefaults } from '@editor/scene/entities/sprite-defaults';
import { SpriteEntities } from '@editor/scene/entities/sprite-entities';
import { DefaultScene } from '@editor/scene/default-scene';
import { ProjectSettingsService } from '@editor/project/project-settings.service';

const tr = scoped('editor.scene_tree');
const uiTr = scoped('editor.ui_kinds');

/** What kind of thing an entity is, for grouping them in menus. */
export type EntityGroup = 'empty' | '2d' | 'primitive' | 'sound' | 'terrain' | 'water' | 'text' | 'ui' | 'light' | 'probe' | 'effect' | 'particles' | 'camera' | 'other';

/** Something that can be added to a scene. */
export interface EntityKind {
  group: EntityGroup;
  metadata: ClassMetadata;
  /** Null when the user gives up (e.g. cancels a file picker). */
  create: () => SceneEntity | null | Promise<SceneEntity | null>;
  /** It finds its own place in the scene, in place of `create`. */
  add?: (parent: SceneEntity | null) => Promise<void>;
  icon?: string;
}

/** Registered classes that are not offered. */
const HIDDEN = new Set(['SceneEntity', 'Scene']);

/** The entities a scene can be given, and adding them: the Scene Tree's add menu and the Entity menu. */
@Injectable({ providedIn: 'root' })
export class EntityCreatorService {
  private readonly editor = inject(EditorService);
  private readonly ops = inject(EntityOpsService);
  private readonly terrainDialog = inject(TerrainDialogService);
  private readonly guide = inject(TerrainGuideService);
  private readonly files = inject(HeightmapFileService);
  private readonly ui = inject(UiEntitiesService);
  private readonly projectSettings = inject(ProjectSettingsService);

  /** What the editor makes itself. */
  private readonly builtIn: EntityKind[] = [
    this.kind('empty', tr('label.empty_object'), 'Built-in', tr('label.empty_object_description'), (name) => SceneEntity.instanciate(name)),
    this.kind('2d', tr('label.sprite_square'), tr('label.group_2d'), tr('label.sprite_square_description'), (name) => SpriteEntities.shape(this.editor.gl, name, BuiltinTextures.spriteSquare)),
    this.kind('2d', tr('label.sprite_circle'), tr('label.group_2d'), tr('label.sprite_circle_description'), (name) => SpriteEntities.shape(this.editor.gl, name, BuiltinTextures.spriteCircle)),
    this.kind('2d', tr('label.sprite_triangle'), tr('label.group_2d'), tr('label.sprite_triangle_description'), (name) => SpriteEntities.shape(this.editor.gl, name, BuiltinTextures.spriteTriangle)),
    this.kind('2d', tr('label.tilemap'), tr('label.group_2d'), tr('label.tilemap_description'), (name) => this.asProject(SpriteEntities.tilemap(this.editor.gl, name))),
    this.kind('2d', tr('label.sprite_shape'), tr('label.group_2d'), tr('label.sprite_shape_description'), (name) => this.asProject(SpriteEntities.spriteShape(this.editor.gl, name))),
    this.kind('2d', tr('label.light_2d_point'), tr('label.group_2d'), tr('label.light_2d_point_description'), (name) => SpriteEntities.pointLight2D(name)),
    this.kind('2d', tr('label.light_2d_spot'), tr('label.group_2d'), tr('label.light_2d_spot_description'), (name) => SpriteEntities.spotLight2D(name)),
    this.kind('2d', tr('label.camera_2d'), tr('label.group_2d'), tr('label.camera_2d_description'), (name) => DefaultScene.camera2D(name, this.projectSettings.settings().camera2D)),
    ...PRIMITIVES.map((p) =>
      this.kind('primitive', p.name, tr('label.primitives'), p.description, (name) => PrimitiveFactory.create(this.editor.gl, p, name)),
    ),
    this.kind('sound', tr('label.sound_emitter'), tr('label.sound'), tr('label.sound_emitter_description'), (name) => AudioEntities.createEmitter(name)),
    this.kind('terrain', tr('label.terrain'), tr('label.terrain'), tr('label.terrain_description'), () => this.flatTerrain()),
    this.kind('terrain', tr('label.terrain_heightmap'), tr('label.terrain'), tr('label.terrain_heightmap_description'), () => this.heightmapTerrain()),
    this.kind('water', tr('label.water'), tr('label.terrain'), tr('label.water_description'), (name) => WaterEntities.create(this.editor.gl, name)),
    this.kind('probe', tr('label.reflection_probe'), tr('label.light'), tr('label.reflection_probe_description'), (name) => ProbeEntities.create(name)),
    this.kind('effect', tr('label.volume_global'), tr('label.effects'), tr('label.volume_global_description'), (name) => VolumeEntities.create(name, true)),
    this.kind('effect', tr('label.volume_box'), tr('label.effects'), tr('label.volume_box_description'), (name) => VolumeEntities.create(name, false)),
    ...PARTICLE_PRESETS.map((p): EntityKind => ({
      ...this.kind('particles', tr(`label.${p.key}`), tr('label.group_particles'), tr(`label.${p.key}_description`), (name) => ParticleEntities.create(this.editor.gl, name, p, this.projectSettings.is2D())),
      icon: p.icon,
    })),
    this.kind('text', uiTr('label.text_world'), uiTr('label.group'), uiTr('info.text_world'), (name) => UiEntitiesService.text(this.editor.gl, name)),
    this.uiKind('canvas', 'fa-table-columns', () => this.ui.addCanvas('screen')),
    this.uiKind('canvas_world', 'fa-panorama', () => this.ui.addCanvas('world')),
    ...UI_KINDS.map((k) => this.uiKind(k.kind, k.icon, (parent) => this.ui.add(k.kind, parent))),
  ];

  /** Everything that can be added now: the editor's own, then the engine's and the project's registered classes. */
  kinds(): EntityKind[] {
    const registered = ObjectInstanciator.getMetadata([ClassType.Entity, ClassType.Light]).filter((m) => !HIDDEN.has(m.name));
    return [
      ...EntityCreatorService.ordered(this.builtIn, this.projectSettings.is2D()),
      ...registered.map((metadata): EntityKind => ({
        group: metadata.type === ClassType.Light ? 'light' : metadata.name === 'Camera' ? 'camera' : 'other',
        metadata,
        create: () => ObjectInstanciator.instanciateObjectFromJsonData<SceneEntity>(metadata.name, ['New ' + metadata.name]) ?? null,
      })),
    ];
  }

  /**
   * Adds a new entity to the open scene, in front of the camera, and selects it.
   * @param kind What to add.
   * @param parent The entity it goes under; null: the top of the scene.
   */
  async add(kind: EntityKind, parent: SceneEntity | null = null): Promise<void> {
    if (kind.add) return kind.add(parent);
    const scene = this.editor.scene;
    const entity = scene ? await kind.create() : null;
    // Another scene may have opened while a dialog waited.
    if (!entity || this.editor.scene !== scene) return;
    const under = parent && scene.objects.includes(parent) ? parent : null;
    // A child starts at its parent; a new terrain has its place beside the others.
    if (!under && kind.group !== 'terrain') FrontPlacement.place(entity, scene, this.editor.camera);
    // 2D things go on the XY plane, wherever the view looked from.
    if (!under && (kind.group === '2d' || (kind.group === 'particles' && this.projectSettings.is2D()))) EntityCreatorService.ontoPlane(entity);
    for (const e of entity.tree()) scene.addEntity(e);
    if (under) entity.transform.setParent(under.transform);
    await this.ops.added(entity, tr('label.history_create', { name: entity.name }));
  }

  /** Puts a new 2D entity on the XY plane where it was placed (a camera 10 units in front of it, looking at it; a spot light pointing down it). */
  static ontoPlane(entity: SceneEntity): void {
    const [x, y] = entity.transform.worldPosition;
    const camera = entity instanceof Camera;
    entity.transform.setWorldPosition(x, y, camera ? 10 : 0);
    entity.transform.setLocalRotation(0, camera ? 180 : 0, 0);
    entity.transform.updateMatrices();
    if (entity instanceof SpotLight) SpriteEntities.pointDown(entity);
  }

  /** 2D projects see the 2D kinds first and the 3D-only ones (terrain, water, probes) last; 3D projects the other way. */
  static ordered(kinds: readonly EntityKind[], is2D: boolean): EntityKind[] {
    const late = new Set<EntityGroup>(is2D ? ['primitive', 'terrain', 'water', 'probe'] : ['2d']);
    const first = is2D ? kinds.filter((k) => k.group === 'empty' || k.group === '2d') : kinds.filter((k) => !late.has(k.group));
    const rest = kinds.filter((k) => !first.includes(k) && !late.has(k.group));
    return [...first, ...rest, ...kinds.filter((k) => late.has(k.group))];
  }

  private kind(group: EntityGroup, name: string, path: string, description: string, make: (name: string) => ReturnType<EntityKind['create']>): EntityKind {
    return { group, metadata: { name, type: ClassType.Entity, path, description }, create: () => make(this.freeName(name)) };
  }

  private uiKind(key: string, icon: string, add: NonNullable<EntityKind['add']>): EntityKind {
    const metadata = { name: uiTr(`label.${key}`), type: ClassType.Entity, path: uiTr('label.group'), description: uiTr(`info.${key}`) };
    return { group: 'ui', icon, metadata, add, create: () => null };
  }

  /** A new 2D entity with what the project's settings say it starts with. */
  private asProject(entity: SceneEntity): SceneEntity {
    return SpriteDefaults.prepareEntity(entity, this.projectSettings.settings());
  }

  private freeName(base: string): string {
    return EntityTree.uniqueName((this.editor.scene?.objects ?? []).map((e) => e.name), base);
  }

  private async flatTerrain(): Promise<SceneEntity | null> {
    const options = await this.terrainDialog.ask();
    if (!options) return null;
    const first = !this.editor.scene?.objects.some((e) => e.getBehaviour(TerrainBehaviour));
    const terrain = this.besideOthers(TerrainFactory.createEntity(this.editor.gl, this.freeName(tr('label.terrain')), TerrainFactory.flatGrid(options)));
    // A scene is laid out to scale before its ground has a look.
    if (first) this.guide.set(true);
    return terrain;
  }

  private async heightmapTerrain(): Promise<SceneEntity | null> {
    const file = await this.files.pick();
    if (!file) return null;
    try {
      const answer = await this.terrainDialog.askHeightmap(await this.files.load(file));
      if (!answer) return null;
      const { loaded, options } = answer;
      const entity = TerrainFactory.createEntity(this.editor.gl, this.freeName(tr('label.terrain')), HeightmapTerrain.grid(loaded, options));
      const terrain = entity.getBehaviour(TerrainBehaviour);
      if (terrain) heightmapSources.set(terrain, { loaded, options });
      return this.besideOthers(entity);
    } catch (err) {
      console.error('[terrain] The heightmap could not be read.', err);
      return null;
    }
  }

  /** A new terrain goes next to the ones there are, not over them. */
  private besideOthers(entity: SceneEntity): SceneEntity {
    TerrainPlacement.placeNew(entity, this.editor.scene?.objects ?? []);
    return entity;
  }
}
