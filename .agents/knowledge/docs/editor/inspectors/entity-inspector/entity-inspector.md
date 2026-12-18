# EntityInspector (`src/editor/inspectors/entity-inspector/entity-inspector.ts`)

This component is responsible for displaying and managing the properties and behaviors of a selected `SceneEntity` within the editor, including special handling for prefab linking and terrain parts.

## Look here to
- How to modify the list of properties that are hidden from the inspector display (e.g., excluding `prefabUri`).
- How to implement custom logic for a property type that currently throws an error in `onDefaultChange()`.
- How to trigger the Asset Explorer to navigate to and select the prefab file associated with an entity.
- How to change the logic for counting prefab overrides when an entity is selected.
- How to apply or revert an entity's property overrides back to the original prefab definition.
- How to hook into the property mapping process to change how a raw entity key is displayed in the inspector.

## Not here
- The definition of the entity properties themselves: these reside in the `SceneEntity` class structure.
- The core logic for creating new behaviors: this is handled by the `BehaviourCreatorService` ([editor/scene/entities/behaviour-creator.service.md]).
- The visual representation of the inspector controls: this is handled by child components like `ObjectInspector` and `TransformInspector`.
- The service responsible for finding asset files by ID: this is the `AssetsExplorerService` ([editor/assets/explorer/assets-explorer.service.md]).

## How it works
### Entity Property Preparation Flow
1. The `targetEntity` setter is called with a `SceneEntity`.
2. `_isScene` is set based on `entity.className == 'Scene'`.
3. `prepareProperties(entity)` is called, which iterates over `Object.keys(entity)`.
4. Each key is filtered using `isPropertyValid` (checking for private status and exclusion list).
5. Valid keys are mapped to `ITargetProperty` using `mapProperty`, which determines the property type (enum or object).
6. The resulting list populates `objectsToshow`.

### Prefab Override Counting Flow
1. `countOverrides()` is called, which checks if the `instanceRoot` is different from `countedFor`.
2. If different, `countedFor` is set to the `root` (`instanceRoot`).
3. `links.overrideCount(root)` is called asynchronously.
4. Upon resolution, `prefabOverrideCount` is set, and `cdrPrefab.markForCheck()` is called to update the view.

### Applying/Reverting Prefab Changes Flow
1. To revert, `revertPrefab()` calls `links.revert(root)` via the internal `run` wrapper, which manages `prefabBusy` state.
2. To apply, `applyToPrefab()` calls `links.applyToPrefab(root)` via the internal `run` wrapper.
3. The `run` wrapper handles setting `prefabBusy = true`, executing the action, and ensuring `prefabBusy = false` in the `finally` block.

## Changing it
### Adding a new property to be displayed
1. Add the property key to the `SceneEntity` definition (outside this file).
2. If the property is not an enum, ensure `getObjectType` correctly identifies its type.
3. If the property needs special handling, override `isPropertyValid` or extend `mapProperty`.

### Customizing how a property value is updated
1. If the default `onValueChanged` is insufficient, override it to implement specific logic for the property key.
2. Ensure that any required side effects (like calling `editorService.requestCanvasResize()`) are present in the override.

### Modifying Prefab Link Behavior
1. To change the logic when an entity is unlinked, modify `unlinkPrefab()` to alter the call to `this.links.unlink(root)`.
2. To change the error reporting during prefab operations, modify the `catch` block within the private `run` method.

## Contracts & pitfalls
- The `targetEntity` setter must be called before any inspector logic relies on `this.entity` being populated.
- `onDefaultChanged` throws an error if not implemented, indicating that custom logic must be added for specific properties if they require non-standard handling.
- `prefabOverrideCount` calculation is strictly tied to the `instanceRoot` and is only calculated once per root instance, managed by `countedFor`.
- `onValueChanged` assumes that setting `this.entity[entityProperty.key] = value` is sufficient to update the property model, which is true for non-color/non-enum changes.
- The `onDefaultChanged` logic for `isMain` camera relies on `GameView.makeMainCamera` being the authoritative source for scene camera state.

## Configuration
No configuration.
