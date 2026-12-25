# EntitySnapshotService (`src/editor/scene/entities/entity-snapshot.service.ts`)

This service manages the process of capturing the current state of a scene entity into a snapshot and subsequently rebuilding that state back into the scene for operations like copy, paste, or undo.

## Look here to
- How to capture the current state of a `SceneEntity` into an `EntitySnapshot`?
- Where is the logic for restoring a snapshot into the scene, respecting original IDs?
- How to handle the difference between a snapshot derived from a prefab link versus a standalone entity data snapshot?
- What services are injected to perform the linking and animation previews?

## Not here
- The definition of `SceneEntity` or `PrefabData`: these are types imported from `omega-game-engine`.
- The implementation details of reading a prefab by URI: handled by `PrefabLinkService` ([editor/assets/explorer/prefab-link.service.md]).
- The core scene/GL context access: provided by `EditorService` ([editor/core/editor.service.md]).

## How it works
### Taking a snapshot of an entity
1. Call `take(entity)` on `EntitySnapshotService`.
2. Use `animation.atRest(() => Prefabs.fromEntity(entity))` to get the entity's data (`data`).
3. Check if `entity` is an instance of `PrefabInstances`.
4. If it is a prefab instance, call `links.read(entity.prefabUri)` to get the base prefab data.
5. If the prefab is found, construct a `SnapshotLink` containing the URI, prefab data, calculated overrides, and entity IDs.
6. Return the `EntitySnapshot` containing the name, data, and the optional link.

### Restoring a snapshot into the scene
1. Call `restore(snapshot, parent, keepIds)` on `EntitySnapshotService`.
2. Check if `editorService.scene` and `editorService.gl` are available; return `null` if not.
3. Check if `snapshot.link` exists.
4. If `link` exists, call `Prefabs.instantiate` using the link's prefab, URI, overrides, and IDs (respecting `keepIds`).
5. If no `link` exists, call `Prefabs.instantiate` using the snapshot's raw `data`, parent, and `keepIds`.
6. Set the restored root entity's name to `snapshot.name`.
7. Return the root `SceneEntity`.

## Changing it
### Modifying how prefab overrides are captured during snapshotting
1. Modify the logic inside `take()` to alter how `PrefabInstances.overrides(entity, prefab)` is called or what data is passed to it.
2. Ensure the resulting `SnapshotLink` structure remains compatible with `restore()`.

### Changing the default behavior of ID restoration upon restore
1. Modify the `restore()` method to change the default value of `keepIds` when calling `Prefabs.instantiate` if the snapshot does not contain a link.
2. If the change affects how IDs are handled across the application, review usage in components calling `restore()`.

## Contracts & pitfalls
- The `restore` method relies on `editorService.scene` and `editorService.gl` being present; otherwise, it returns `null`.
- If `snapshot.link` is present, the `restore` method relies on `Prefabs.instantiate` correctly using the `link.ids` map to preserve original IDs when `keepIds` is true.
- The `take` method assumes that if `entity` is a `PrefabInstances`, `links.read(entity.prefabUri)` will return a valid `PrefabData` if the URI is valid.

## Configuration
No configuration.
