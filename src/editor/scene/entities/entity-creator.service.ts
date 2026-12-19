import { inject, Injectable } from '@angular/core';
import { ClassMetadata, ClassType, ObjectInstanciator, SceneEntity, TerrainBehaviour } from 'omega-game-engine';
import { PRIMITIVES, PrimitiveFactory } from '@editor/scene/entities/primitive-factory';
import { scoped } from '../../../i18n/i18n';
import { EditorService } from '@editor/core/editor.service';
import { EntityOpsService } from './entity-ops.service';
import { TerrainDialogService } from '@editor/terrain/creation/terrain-dialog.service';
import { heightmapSources, HeightmapTerrain } from '@editor/terrain/heightmap/heightmap-terrain';
import { HeightmapFileService } from '@editor/terrain/heightmap/heightmap-file.service';
import { TerrainFactory } from '@editor/terrain/creation/terrain-factory';
import { TerrainPlacement } from '@editor/terrain/creation/terrain-placement';
import { AudioEntities } from '@editor/scene/entities/audio-entities';
import { WaterEntities } from '@editor/scene/entities/water-entities';
import { FrontPlacement } from '@editor/scene/entities/front-placement';
import { EntityTree } from '@editor/scene/entities/entity-tree';

const tr = scoped('editor.scene_tree');

/** What kind of thing an entity is, for grouping them in menus. */
export type EntityGroup = 'empty' | 'primitive' | 'sound' | 'terrain' | 'water' | 'light' | 'camera' | 'other';

/** Something that can be added to a scene. */
export interface EntityKind {
  group: EntityGroup;
  metadata: ClassMetadata;
  /** Null when the user gives up (e.g. cancels a file picker). */
  create: () => SceneEntity | null | Promise<SceneEntity | null>;
}

/** Registered classes that are not offered. */
const HIDDEN = new Set(['SceneEntity', 'Scene']);

/** The entities a scene can be given, and adding them: the Scene Tree's add menu and the Entity menu. */
@Injectable({ providedIn: 'root' })
export class EntityCreatorService {
  private readonly editor = inject(EditorService);
  private readonly ops = inject(EntityOpsService);
  private readonly terrainDialog = inject(TerrainDialogService);
  private readonly files = inject(HeightmapFileService);

  /** What the editor makes itself. */
  private readonly builtIn: EntityKind[] = [
    this.kind('empty', tr('label.empty_object'), 'Built-in', tr('label.empty_object_description'), (name) => SceneEntity.instanciate(name)),
    ...PRIMITIVES.map((p) =>
      this.kind('primitive', p.name, tr('label.primitives'), p.description, (name) => PrimitiveFactory.create(this.editor.gl, p, name)),
    ),
    this.kind('sound', tr('label.sound_emitter'), tr('label.sound'), tr('label.sound_emitter_description'), (name) => AudioEntities.createEmitter(name)),
    this.kind('terrain', tr('label.terrain'), tr('label.terrain'), tr('label.terrain_description'), () => this.flatTerrain()),
    this.kind('terrain', tr('label.terrain_heightmap'), tr('label.terrain'), tr('label.terrain_heightmap_description'), () => this.heightmapTerrain()),
    this.kind('water', tr('label.water'), tr('label.terrain'), tr('label.water_description'), (name) => WaterEntities.create(this.editor.gl, name)),
  ];

  /** Everything that can be added now: the editor's own, then the engine's and the project's registered classes. */
  kinds(): EntityKind[] {
    const registered = ObjectInstanciator.getMetadata([ClassType.Entity, ClassType.Light]).filter((m) => !HIDDEN.has(m.name));
    return [
      ...this.builtIn,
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
    const scene = this.editor.scene;
    const entity = scene ? await kind.create() : null;
    // Another scene may have opened while a dialog waited.
    if (!entity || this.editor.scene !== scene) return;
    const under = parent && scene.objects.includes(parent) ? parent : null;
    // A child starts at its parent; a new terrain has its place beside the others.
    if (!under && kind.group !== 'terrain') FrontPlacement.place(entity, scene, this.editor.camera);
    scene.addEntity(entity);
    if (under) entity.transform.setParent(under.transform);
    await this.ops.added(entity, tr('label.history_create', { name: entity.name }));
  }

  private kind(group: EntityGroup, name: string, path: string, description: string, make: (name: string) => ReturnType<EntityKind['create']>): EntityKind {
    return { group, metadata: { name, type: ClassType.Entity, path, description }, create: () => make(this.freeName(name)) };
  }

  private freeName(base: string): string {
    return EntityTree.uniqueName((this.editor.scene?.objects ?? []).map((e) => e.name), base);
  }

  private async flatTerrain(): Promise<SceneEntity | null> {
    const options = await this.terrainDialog.ask();
    if (!options) return null;
    return this.besideOthers(TerrainFactory.createEntity(this.editor.gl, this.freeName(tr('label.terrain')), TerrainFactory.flatGrid(options)));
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
