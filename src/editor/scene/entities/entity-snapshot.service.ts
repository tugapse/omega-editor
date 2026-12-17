import { inject, Injectable } from '@angular/core';
import {
  instanceOverrides,
  instantiatePrefab,
  isPrefabInstance,
  PrefabData,
  prefabFromEntity,
  PrefabOverrideSet,
  SceneEntity,
  Transform,
} from 'omega-game-engine';
import { PrefabLinkService } from '@editor/assets/explorer/prefab-link.service';
import { EditorService } from '@editor/core/editor.service';

/** A linked prefab instance, rebuilt from its prefab with its changes on top. */
interface SnapshotLink {
  uri: string;
  prefab: PrefabData;
  overrides: PrefabOverrideSet;
  /** Prefab id → id in the scene, to rebuild it with the same ids. */
  ids: { [prefabId: string]: string };
}

/**
 * An entity and everything under it, as it was: later edits to the entity
 * do not change it. A linked prefab instance stays linked when it is rebuilt.
 */
export interface EntitySnapshot {
  name: string;
  data: PrefabData;
  link: SnapshotLink | null;
}

/** Takes entities out of the scene as snapshots and builds them back (copy, paste, duplicate, undo). */
@Injectable({ providedIn: 'root' })
export class EntitySnapshotService {
  private readonly editorService = inject(EditorService);
  private readonly links = inject(PrefabLinkService);

  /**
   * Captures the current state of an entity as a snapshot.
   * @param entity The SceneEntity to snapshot.
   * @returns A promise that resolves to the EntitySnapshot.
   */
  async take(entity: SceneEntity): Promise<EntitySnapshot> {
    const data = prefabFromEntity(entity);
    let link: SnapshotLink | null = null;
    if (isPrefabInstance(entity)) {
      const prefab = await this.links.read(entity.prefabUri);
      if (prefab) {
        link = {
          uri: entity.prefabUri,
          prefab,
          overrides: instanceOverrides(entity, prefab),
          ids: { ...entity.prefabIds },
        };
      }
    }
    return { name: entity.name, data, link };
  }

  /**
   * Builds the snapshot into the scene under `parent`. With `keepIds` the
   * entities get their old ids back (undo, or the first paste after a cut);
   * without, fresh ones (a copy).
   * @param snapshot The EntitySnapshot to restore.
   * @param parent The Transform under which the entities should be placed.
   * @param keepIds If true, restores original entity IDs; otherwise, generates new ones.
   * @returns A promise that resolves to the root SceneEntity of the restored structure, or null if scene/GL context is missing.
   */
  async restore(snapshot: EntitySnapshot, parent: Transform | null, keepIds: boolean): Promise<SceneEntity | null> {
    const scene = this.editorService.scene;
    const gl = this.editorService.gl;
    if (!scene || !gl) return null;
    const link = snapshot.link;
    const { root } = link
      ? await instantiatePrefab(gl, scene, link.prefab, {
          parent,
          prefabUri: link.uri,
          overrides: link.overrides,
          ids: keepIds ? link.ids : undefined,
        })
      : await instantiatePrefab(gl, scene, snapshot.data, { parent, keepIds });
    root.name = snapshot.name;
    return root;
  }
}