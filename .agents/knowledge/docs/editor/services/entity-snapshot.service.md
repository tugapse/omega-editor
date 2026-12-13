# EntitySnapshotService (`src/editor/services/entity-snapshot.service.ts`)

This service manages the serialization (taking) and deserialization (restoring) of scene entities into a snapshot format, supporting both direct entity data and linked prefab instances.

## Look here to
- How to capture an entity's state, including its prefab link and overrides?
- How to restore a snapshot into the scene, specifically controlling if original IDs are preserved?
- Where is the logic to handle prefab instances versus standalone entity data during restoration?
- What is the structure of `EntitySnapshot` when dealing with linked prefabs?

## Not here
- The definition of `SceneEntity` or `Transform`: these are core engine types.
- The implementation details of reading a prefab URI: handled by [PrefabLinkService](/editor/components/asset-explorer/prefab-link.service.md).
- The low-level instantiation logic: handled by `omega-game-engine` functions like `instantiatePrefab`.

## How it works
### Taking an entity snapshot
1. Call `take(entity: SceneEntity)` on `EntitySnapshotService`.
2. `prefabFromEntity(entity)` is called to get the base data.
3. If `isPrefabInstance(entity)` is true, it attempts to read the prefab using `this.links.read(entity.prefabUri)`.
4. If the prefab is found, a `SnapshotLink` is constructed containing the URI, prefab data, calculated overrides (`instanceOverrides`), and entity IDs.
5. The resulting `EntitySnapshot` is returned, containing the name, data, and the optional link.

### Restoring a snapshot
1. Call `restore(snapshot: EntitySnapshot, parent: Transform | null, keepIds: boolean)` on `EntitySnapshotService`.
2. Checks if `snapshot.link` exists.
3. If `link` exists, `instantiatePrefab` is called using the prefab data from the link, passing `parent`, `link.uri`, `link.overrides`, and `link.ids` (conditionally based on `keepIds`).
4. If no `link` exists, `instantiatePrefab` is called using `snapshot.data`, passing `parent` and `keepIds`.
5. The returned root entity's name is set to `snapshot.name`.

## Changing it
### Modifying how prefab overrides are calculated
1. Modify the logic within `take()` to alter how `instanceOverrides(entity, prefab)` is computed before constructing `SnapshotLink`.
2. Ensure any downstream consumers relying on the structure of `PrefabOverrideSet` are compatible with the new calculation.

### Changing the default ID behavior during restoration
1. Modify the `restore()` method signature or internal logic to change the default behavior of `keepIds` when `snapshot.link` is present.
2. Update any calling code that relies on the default `keepIds` value when restoring a linked prefab.

## Contracts & pitfalls
- The `take()` method relies on `omega-game-engine` functions (`prefabFromEntity`, `isPrefabInstance`) correctly identifying the entity type.
- When restoring a linked prefab, the `ids` map in `SnapshotLink` must accurately reflect the original IDs if `keepIds` is true, as this is required by `instantiatePrefab`.
- The service depends on `EditorService` providing valid `scene` and `gl` objects before `restore()` can proceed.

## Configuration
No configuration.
