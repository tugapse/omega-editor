# EntitySnapshotService (`src/editor/scene/entities/entity-snapshot.service.ts`)

This service manages the process of capturing the current state of a scene entity into a snapshot and subsequently rebuilding that state back into the scene for operations like copy, paste, and undo.

## Look here to
- How do I capture the current state of a `SceneEntity` into an `EntitySnapshot`?
- Where is the logic to rebuild an `EntitySnapshot` back into the scene, respecting original IDs?
- How does `EntitySnapshotService` interact with the `EditorService` and `PrefabLinkService`?
- What are the inputs required for `restore` to successfully place entities in the scene?

## Not here
- The definition of `SceneEntity` or `PrefabData`: these are imported from `omega-game-engine`.
- The implementation details of reading a prefab by URI: handled by `PrefabLinkService` ([editor/assets/explorer/prefab-link.service.md](/editor/assets/explorer/prefab-link.service.md)).
- Accessing the global scene or GL context: provided via `EditorService` ([editor/core/editor.service.md](/editor/core/editor.service.md)).

## How it works
### Taking an Entity Snapshot
1. Call `take(entity: SceneEntity)` on `EntitySnapshotService`.
2. `Prefabs.fromEntity(entity)` converts the entity into `PrefabData`.
3. If the entity is a `PrefabInstances`, the service calls `this.links.read(entity.prefabUri)` to fetch the base prefab data.
4. If the prefab is found, a `SnapshotLink` is constructed containing the URI, prefab data, calculated overrides, and entity IDs.
5. The function returns an `EntitySnapshot` containing the name, data, and the optional link.

### Restoring a Snapshot
1. Call `restore(snapshot: EntitySnapshot, parent: Transform | null, keepIds: boolean)`.
2. The service checks if `this.editorService.scene` and `this.editorService.gl` are available; if not, it returns `null`.
3. If `snapshot.link` exists (it was a linked prefab instance):
    a. `Prefabs.instantiate` is called using the prefab data from the link, passing the parent, URI, overrides, and IDs (if `keepIds` is true).
4. If `snapshot.link` is null (it was a standalone data snapshot):
    a. `Prefabs.instantiate` is called using `snapshot.data`, passing the parent and `keepIds`.
5. The resulting root entity's name is set to `snapshot.name`.
6. The root `SceneEntity` is returned.

## Changing it
### Modifying how linked prefabs are restored
1. Modify the logic inside `restore` where `link` is present.
2. Adjust how `overrides` are calculated or passed to `Prefabs.instantiate` if the calculation logic needs to change.
3. Ensure that the `ids` object passed to `Prefabs.instantiate` correctly reflects the desired ID behavior based on `keepIds`.

### Changing the snapshot creation process
1. Modify the logic within `take(entity: SceneEntity)` to alter how `PrefabData` is derived from the entity.
2. If you need to change how `SnapshotLink` is constructed, update the logic that checks `PrefabInstances.is(entity)` and calls `this.links.read()`.

## Contracts & pitfalls
- The `restore` method relies on `this.editorService.scene` and `this.editorService.gl` being present; otherwise, it returns `null`.
- When restoring a linked prefab, the `ids` object in `SnapshotLink` must correctly map prefab IDs to scene IDs if `keepIds` is true.
- `Prefabs.fromEntity(entity)` is the source of truth for the base `PrefabData` when creating a snapshot.
- The `restore` method assumes that if `keepIds` is false, `Prefabs.instantiate` will generate fresh IDs correctly.

## Configuration
No configuration.
