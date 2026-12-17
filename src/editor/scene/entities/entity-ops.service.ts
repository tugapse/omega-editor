import { inject, Injectable } from '@angular/core';
import { Scene, SceneEntity } from 'omega-game-engine';
import { DropPosition, EntityTree } from '@editor/scene/entities/entity-tree';
import { EditorService } from '@editor/core/editor.service';
import { EntitySnapshot, EntitySnapshotService } from './entity-snapshot.service';
import { SceneHistoryService } from '../history/scene-history.service';
import { SceneTreeService } from '../tree/scene-tree.service';

/** Where an entity was: its parent and its place in the scene's object order. */
interface Place {
  uuid: string;
  parentUuid: string | null;
  index: number;
}

/** A deleted entity: what to build back and where. */
interface Removed {
  snapshot: EntitySnapshot;
  place: Place;
}

/**
 * The changes the Scene Tree makes to the scene (delete, paste, duplicate,
 * move, rename...). Each one is recorded in the scene history, so it can be
 * undone; entities are found again by uuid, as undo builds them anew.
 * @injectable
 * @providesIn 'root'
 */
@Injectable({ providedIn: 'root' })
export class EntityOpsService {
  private readonly editorService = inject(EditorService);
  private readonly snapshots = inject(EntitySnapshotService);
  private readonly history = inject(SceneHistoryService);
  private readonly sceneTree = inject(SceneTreeService);

  /**
   * Snapshots of the entities that are not under another one of them.
   * @param entities The array of entities to take snapshots for.
   * @returns A promise that resolves to an array of EntitySnapshot objects.
   */
  async take(entities: SceneEntity[]): Promise<EntitySnapshot[]> {
    return Promise.all(EntityTree.topLevel(entities).map((e) => this.snapshots.take(e)));
  }

  /**
   * Deletes the entities and everything under them.
   * @param entities The entities to remove.
   * @param label A descriptive label for the history entry.
   * @returns A promise that resolves to the number of entities deleted.
   */
  async remove(entities: SceneEntity[], label: string): Promise<number> {
    const scene = this.scene();
    const roots = EntityTree.topLevel(entities).filter((e) => e !== (scene as unknown as SceneEntity));
    if (!scene || !roots.length) return 0;
    const removed: Removed[] = await Promise.all(
      roots.map(async (e) => ({ snapshot: await this.snapshots.take(e), place: this.placeOf(scene, e) })),
    );
    this.removeByUuid(scene, removed.map((r) => r.place.uuid));
    this.history.record({
      label,
      undo: () => this.restore(removed),
      redo: () => this.removeByUuid(this.requireScene(), removed.map((r) => r.place.uuid)),
    });
    return roots.length;
  }

  /**
   * Builds snapshots under `parent` (or at the top) and selects the first.
   * @param snapshots An array of EntitySnapshot objects to restore.
   * @param parent The parent entity under which to insert the restored entities.
   * @param keepIds Whether to keep the original entity IDs during restoration.
   * @param label A descriptive label for the history entry.
   * @returns A promise that resolves to an array of newly created SceneEntity objects.
   */
  async insert(snapshots: EntitySnapshot[], parent: SceneEntity | null, keepIds: boolean, label: string): Promise<SceneEntity[]> {
    const scene = this.scene();
    if (!scene || !snapshots.length) return [];
    const roots: SceneEntity[] = [];
    for (const snapshot of snapshots) {
      const root = await this.snapshots.restore(snapshot, parent?.transform ?? null, keepIds);
      if (root) roots.push(root);
    }
    await this.recordAdded(scene, roots, label);
    return roots;
  }

  /**
   * Copies of the entities, each right below its original, with a numbered name.
   * @param entities The entities to duplicate.
   * @param label A descriptive label for the history entry.
   * @returns A promise that resolves to an array of duplicated SceneEntity objects.
   */
  async duplicate(entities: SceneEntity[], label: string): Promise<SceneEntity[]> {
    const scene = this.scene();
    if (!scene) return [];
    const roots: SceneEntity[] = [];
    for (const original of EntityTree.topLevel(entities)) {
      const root = await this.snapshots.restore(await this.snapshots.take(original), original.transform.parent, false);
      if (!root) continue;
      root.name = EntityTree.uniqueName(scene.objects.filter((e) => e !== root).map((e) => e.name), original.name);
      EntityTree.placeAfter(scene.objects, root, original);
      roots.push(root);
    }
    await this.recordAdded(scene, roots, label);
    return roots;
  }

  /**
   * An entity the editor just added to the scene (the "+" menu): undo takes it out.
   * @param entity The entity that was added.
   * @param label A descriptive label for the history entry.
   * @returns A promise that resolves when the addition is recorded.
   */
  async added(entity: SceneEntity, label: string): Promise<void> {
    const scene = this.scene();
    if (scene) await this.recordAdded(scene, [entity], label);
  }

  /**
   * Moves the entities inside `target` or above / below it, in the order
   * given. Entities that would go under themselves are left where they are.
   * @param entities The entities to move.
   * @param target The target entity for the move operation. Can be null for top-level moves.
   * @param position The drop position ('above', 'below', 'inside').
   * @param label A descriptive label for the history entry.
   * @returns The number of entities that were moved.
   */
  move(entities: SceneEntity[], target: SceneEntity | null, position: DropPosition, label: string): number {
    const scene = this.scene();
    if (!scene) return 0;
    const moving = EntityTree.topLevel(entities).filter((e) => e !== target && !(target && EntityTree.isDescendant(target, e)));
    if (!moving.length) return 0;
    const before = moving.map((e) => this.placeOf(scene, e));
    if (target) {
      // Below a target, each one goes below the one placed before it, so they keep their order.
      let anchor = target;
      for (const e of position === 'above' ? [...moving].reverse() : moving) {
        EntityTree.move(scene.objects, e, anchor, position);
        if (position !== 'inside') anchor = e;
      }
    } else {
      for (const e of moving) if (e.transform.parent) e.transform.setParent(null);
    }
    const after = moving.map((e) => this.placeOf(scene, e));
    this.history.record({
      label,
      undo: () => this.applyPlaces(before),
      redo: () => this.applyPlaces(after),
    });
    this.editorService.onSceneUpdated.emit(scene);
    return before.length;
  }

  /**
   * Renames an entity in the scene.
   * @param entity The entity to rename.
   * @param name The new name for the entity.
   * @param label A descriptive label for the history entry.
   */
  rename(entity: SceneEntity, name: string, label: string): void {
    const scene = this.scene();
    const previous = entity.name;
    if (!scene || name === previous) return;
    const uuid = entity.uuid;
    const set = (value: string) => {
      const e = this.requireScene().getEntitieByUuid(uuid);
      if (!e) throw new Error(`[scene history] Entity ${uuid} is gone.`);
      e.name = value;
      this.editorService.onSceneUpdated.emit(this.requireScene());
    };
    entity.name = name;
    this.history.record({ label, undo: () => set(previous), redo: () => set(name) });
    this.editorService.onSceneUpdated.emit(scene);
  }

  // ---- helpers ----

  /**
   * Records the addition of a set of entities to the scene history.
   * @param scene The scene object to record the addition in.
   * @param roots An array of newly added SceneEntity objects.
   * @param label A descriptive label for the history entry.
   * @returns A promise that resolves when the history entry is recorded.
   */
  private async recordAdded(scene: Scene, roots: SceneEntity[], label: string): Promise<void> {
    if (!roots.length) return;
    this.editorService.onSceneUpdated.emit(scene);
    this.select(roots[0]);
    // Recorded at once (Ctrl+Z may come right away); the snapshots redo
    // builds them back from are taken now, as they were added.
    const uuids = roots.map((e) => e.uuid);
    const removed: Promise<Removed[]> = Promise.all(
      roots.map(async (e) => ({ place: this.placeOf(scene, e), snapshot: await this.snapshots.take(e) })),
    );
    this.history.record({
      label,
      undo: async () => {
        await removed;
        this.removeByUuid(this.requireScene(), uuids);
      },
      redo: async () => this.restore(await removed),
    });
    await removed;
  }

  /**
   * Determines the placement information (parent and index) of a given entity within the scene.
   * @param scene The scene object.
   * @param entity The entity whose placement is to be determined.
   * @returns A Place object containing UUID, parent UUID, and index.
   */
  private placeOf(scene: Scene, entity: SceneEntity): Place {
    return {
      uuid: entity.uuid,
      parentUuid: entity.transform.parent?.parentEntity?.uuid ?? null,
      index: scene.objects.indexOf(entity),
    };
  }

  /**
   * Removes entities from the scene based on their UUIDs.
   * @param scene The scene object.
   * @param uuids An array of entity UUIDs to remove.
   */
  private removeByUuid(scene: Scene, uuids: string[]): void {
    for (const uuid of uuids) {
      const e = scene.getEntitieByUuid(uuid);
      if (e) EntityTree.remove(scene, e);
    }
    this.editorService.onSceneUpdated.emit(scene);
    this.select(undefined);
  }

  /**
   * Builds deleted entities back with their ids, under their parents, in their places.
   * @param removed An array of Removed objects containing snapshots and placement data.
   * @returns A promise that resolves when the entities have been restored to the scene.
   */
  private async restore(removed: Removed[]): Promise<void> {
    const scene = this.requireScene();
    const ordered = [...removed].sort((a, b) => a.place.index - b.place.index);
    let first: SceneEntity | undefined;
    for (const { snapshot, place } of ordered) {
      const parent = place.parentUuid ? scene.getEntitieByUuid(place.parentUuid) : null;
      const root = await this.snapshots.restore(snapshot, parent?.transform ?? null, true);
      if (!root) continue;
      EntityOpsService.moveToIndex(scene.objects, root, place.index);
      first ??= root;
    }
    this.editorService.onSceneUpdated.emit(scene);
    this.select(first);
  }

  /**
   * Applies a set of placement changes to the scene, moving entities to their recorded positions.
   * @param places An array of Place objects defining the target positions.
   */
  private applyPlaces(places: Place[]): void {
    const scene = this.requireScene();
    for (const place of [...places].sort((a, b) => a.index - b.index)) {
      const e = scene.getEntitieByUuid(place.uuid);
      if (!e) throw new Error(`[scene history] Entity ${place.uuid} is gone.`);
      const parent = place.parentUuid ? (scene.getEntitieByUuid(place.parentUuid)?.transform ?? null) : null;
      if (e.transform.parent !== parent) e.transform.setParent(parent);
      EntityOpsService.moveToIndex(scene.objects, e, place.index);
    }
    this.editorService.onSceneUpdated.emit(scene);
    this.select(scene.getEntitieByUuid(places[0].uuid));
  }

  /**
   * Selects the entity in the tree, the inspector and the viewport.
   * @param entity The entity to select, or undefined to deselect all.
   */
  select(entity: SceneEntity | undefined): void {
    this.sceneTree.onEntitySelected.emit(entity as SceneEntity);
  }

  /**
   * Retrieves the current scene object, or null if none is available.
   * @returns The Scene object or null.
   */
  private scene(): Scene | null {
    return this.editorService.scene ?? null;
  }

  /**
   * Retrieves the currently active scene object, throwing an error if none is open.
   * @returns The Scene object.
   * @throws {Error} If no scene is open.
   */
  private requireScene(): Scene {
    const scene = this.scene();
    if (!scene) throw new Error('[scene history] No scene is open.');
    return scene;
  }

  /**
   * Moves a specific entity within the objects array to a specified index.
   * @param objects The array of SceneEntity objects.
   * @param entity The entity to move.
   * @param index The target index.
   */
  private static moveToIndex(objects: SceneEntity[], entity: SceneEntity, index: number): void {
    const from = objects.indexOf(entity);
    if (from < 0) return;
    objects.splice(from, 1);
    objects.splice(Math.min(index, objects.length), 0, entity);
  }
}

