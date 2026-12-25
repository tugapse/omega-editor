# EntityInspector (`src/editor/inspectors/entity-inspector/entity-inspector.ts`)

This component is responsible for displaying and allowing modification of properties and behaviours of a selected `SceneEntity` within the editor, handling prefab linking and terrain part management.

## Look here to
- How do I change the list of properties that are hidden from the inspector?
- Where is the logic to count prefab overrides for a selected entity?
- How do I trigger the Asset Explorer to navigate to a prefab's folder?
- What is the flow for applying or reverting entity overrides to a prefab?
- How are properties mapped from a raw `SceneEntity` key to an `ITargetProperty` for display?
- Which behaviours are considered physics-related or terrain parts?

## Not here
- The specific UI components used for controls (e.g., `TextInputInspector`): ([editor/inspectors/controls/text-input-inspector/text-input-inspector.md](editor/inspectors/controls/text-input-inspector/text-input-inspector.md)).
- The definition of specific behaviours like `TerrainVegetationBehaviour`: (omega-game-engine).
- The implementation details of the Asset Explorer service: ([editor/assets/explorer/assets-explorer.service.md](editor/assets/explorer/assets-explorer.service.md)).

## How it works
### Setting the Target Entity
1. The `targetEntity` setter is called with a `SceneEntity`.
2. `this.countedFor` is reset to `null`.
3. `this._isScene` is set based on `entity.className == 'Scene'`.
4. `prepareProperties(entity)` is called to populate `objectsToshow`.
5. `this.entity` is set to the provided entity.

### Preparing Properties
1. `prepareProperties(entity)` is called.
2. It retrieves keys from `EntitySections.keys(entity)`.
3. It filters `Object.keys(entity)` to include keys that are not in `EntitySections.keys(entity)` and pass `isPropertyValid(key)`.
4. Each valid key is mapped to an `ITargetProperty` via `mapProperty(entity, key)`.

### Handling Property Changes
1. `onValueChanged` is called for general property changes. It updates `this.entity[entityProperty.key]` and `entityProperty.property[entityProperty.key]`, and calls `this.editorService.requestCanvasResize()`.
2. `onColorChanged` is called for color changes. It updates `this.entity[entityProperty.key]` and calls `this.editorService.requestCanvasResize()`.
3. `onEnumChange` is called for enum changes. It sets `this.entity![key] = menuItem.value` and calls `this.editorService.requestCanvasResize()`.
4. `onDefaultChanged` is called for default property changes. It sets `this.entity![item.key] = value` and calls `this.editorService.requestCanvasResize()`.

### Prefab Override Operations
1. To count overrides, `countOverrides()` is called. It checks if the root is already counted (`this.countedFor`). If not, it sets `this.countedFor` and calls `this.links.overrideCount(root)`.
2. The result updates `this.prefabOverrideCount` and marks for check.
3. To show the prefab, `showPrefab()` is called. It retrieves `this.prefabFile` and calls `this.explorer.navigate(file.folder)` followed by `this.explorer.select(file.id)`, and sets the footer tab to 'assets'.
4. To revert overrides, `revertPrefab()` calls `this.run(() => this.links.revert(root))`.
5. To apply overrides, `applyToPrefab()` calls `this.run(() => this.links.applyToPrefab(root))`.
6. The private `run` method manages `this.prefabBusy` state, executes the action, and handles errors via `this.explorer.notify`.

## Changing it
### Modifying Property Filtering Logic
1. Update the `excludeProperties` array in the constructor or directly in the class definition to add or remove properties that should not appear.
2. If filtering logic needs to be more complex than checking the exclusion list, modify `protected override isPropertyValid(key: string)`.

### Changing Prefab Link Behavior
1. To alter how prefab linking is managed, modify the `run` method to change how `this.prefabBusy` is managed or how errors are reported via `this.explorer.notify`.
2. To change the logic for determining the root entity, modify the `instanceRoot` or `prefabRoot` getters, referencing `PrefabInstances.rootOf(this.entity)`.
3. To change the navigation behavior when showing the prefab, modify `showPrefab()` by altering calls to `this.explorer.navigate` or `this.explorer.select`.

## Contracts & pitfalls
- The `targetEntity` setter must be called before any property inspection or modification can occur, as it initializes `this.entity`.
- Prefab operations (`revertPrefab`, `applyToPrefab`) rely on `this.instanceRoot` being non-null; if it is null, the operation silently returns.
- The `countOverrides` method ensures that the override count is calculated only once per `instanceRoot` instance, relying on `this.countedFor` to prevent redundant API calls.
- Changes to `excludeProperties` must account for the fact that `onValueChanged` and `onColorChanged` apply changes directly to the `SceneEntity` instance.
- The `run` method assumes that any error thrown during a prefab operation should be reported via `this.explorer.notify` with a specific error type.

## Configuration
No configuration.
