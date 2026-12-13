# EntityInspector (`src/editor/inspectors/entity-inspector/entity-inspector.ts`)

This file provides the UI component responsible for displaying and allowing modification of properties and behaviors attached to a selected `SceneEntity` within the editor.

## Look here to
- How to change the properties displayed for a `SceneEntity` in the inspector?
- Where is the logic to handle prefab linking, reverting, or applying overrides?
- How to add a new `EntityBehaviour` to an entity via the inspector UI?
- What properties are explicitly excluded from the inspector view (e.g., internal state)?
- How to trigger the selection of the entity's root prefab in the Asset Explorer?

## Not here
- The definition of specific behaviours like `ColliderBehaviour` or `TerrainBehaviour` (defined in `omega-game-engine`).
- The implementation of the Asset Explorer navigation logic ([editor/components/asset-explorer/assets-explorer.service.md]).
- The logic for managing the main camera selection ([editor/scene/game-view.md]).

## How it works
### Initializing and Preparing Properties
1. The component is initialized, setting up internal state and converting `CameraType` enums using `convertEnumToObject`.
2. The `targetEntity` input is set, which triggers `prepareProperties(entity)`.
3. `prepareProperties` iterates over the entity's keys, filters them using `isPropertyValid`, and maps valid keys to `ITargetProperty` objects, populating `objectsToshow`.

### Handling Property Changes
1. When `onValueChanged` is called, the entity property is updated directly, and `editorService.requestCanvasResize()` is called.
2. When `onColorChanged` is called, the entity property is updated with the new `Color`.
3. When `onDefaultChanged` is called, the entity property is updated; if the key is `'isMain'` and the entity is a `Camera`, `makeMainCamera` is called to update the main camera state.

### Managing Prefab Instances
1. When the component is shown, `countOverrides()` is called to determine the number of overrides on the entity's instance root via `links.overrideCount(root)`.
2. `showPrefab()` uses `prefabFile` (derived from `prefabRoot`) to navigate and select the corresponding asset in the Asset Explorer.
3. `revertPrefab()` or `applyToPrefab()` calls `links.revert(root)` or `links.applyToPrefab(root)` respectively, wrapping the operation in `run()` to manage `prefabBusy` state.

## Changing it
### Adding a new property to the inspector
1. Add the new property key to the `entity` object when setting `targetEntity`.
2. Ensure the property is not in the `excludeProperties` array.
3. If the property requires special handling (like being an enum), ensure it is registered in `this._enums` during construction.

### Modifying prefab override logic
1. Modify the `countOverrides()` method to change how `links.overrideCount(root)` is called or how `this.prefabOverrideCount` is set.
2. Update the `run()` private method if the error handling or state management (`prefabBusy`, `countedFor`) needs adjustment during prefab operations.

## Contracts & pitfalls
- The `targetEntity` input must be a `SceneEntity` for property preparation to occur.
- The `onDefaultChange` method throws an error if called, indicating it is unimplemented and should not be used for direct property modification outside of the defined handlers.
- Prefab operations (`revertPrefab`, `applyToPrefab`) are asynchronous and rely on `links.revert`/`links.applyToPrefab` completing successfully; failures are caught and reported via `explorer.notify`.
- Terrain-specific behaviours (`TerrainVegetationBehaviour`, etc.) are managed by their own inspectors and should not be expected to be listed here if `isTerrainPart` returns true.

## Configuration
No configuration.
