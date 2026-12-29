# EntityInspector (`src/editor/inspectors/entity-inspector/entity-inspector.ts`)

This component is responsible for displaying and managing the properties and attached behaviours of a selected `SceneEntity` within the editor interface.

## Look here to
- How do I change the list of properties that are hidden from the inspector?
- Where is the logic to count prefab overrides for a specific instance?
- How can I programmatically trigger the selection of the prefab file in the Asset Explorer?
- What happens when I change the entity's name or tag via the inspector?
- How is the list of properties prepared for display based on the entity's structure?
- Which behaviours are considered physics-related or terrain parts?

## Not here
- The definition of individual behaviours (e.g., `ColliderBehaviour`, `AudioEmitterBehaviour`): These are defined in `omega-game-engine`.
- The UI components used for displaying properties (e.g., `TextInputInspector`): These are imported components.
- The specific logic for rendering the inspector panel: Handled by `InpectorTogglePanel` ([editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md]).

## How it works
### Setting the Target Entity
1. The `targetEntity` setter is called with a `SceneEntity`.
2. `this.countedFor` is reset to `null`.
3. `this._isScene` is set based on whether `entity.className` is 'Scene'.
4. `prepareProperties(entity)` is called to populate `objectsToshow`.
5. `this.entity` is set to the provided entity.

### Preparing Properties for Display
1. `prepareProperties(entity)` is called.
2. It retrieves all keys from `EntitySections.keys(entity)` (own properties).
3. It filters all keys of `entity` that are not in `own` and pass `isPropertyValid(key)`.
4. Each valid key is mapped to an `ITargetProperty` via `mapProperty(entity, key)`.

### Handling Property Changes
1. If `onValueChanged` is called, the value is applied directly to `this.entity[entityProperty.key]` and the property model is updated.
2. If `onColorChanged` is called, the color is applied directly to `this.entity[entityProperty.key]`.
3. If `onEnumChange` is called, the entity's property is set to the `menuItem.value`, and `editorService.requestCanvasResize()` is called.
4. If `onDefaultChanged` is called, the value is applied directly to `this.entity![item.key]`.

### Prefab Override Management
1. `countOverrides()` is called to check if the current entity instance root (`instanceRoot`) has been counted.
2. If not counted, `this.countedFor` is set to the root.
3. `this.links.overrideCount(root)` is called asynchronously.
4. Upon success, `this.prefabOverrideCount` is set, and `cdrPrefab.markForCheck()` is called.
5. `revertPrefab()` calls `this.links.revert(root)` to revert overrides.
6. `applyToPrefab()` calls `this.links.applyToPrefab(root)` to push overrides.

### Adding Behaviours
1. `onAddBehaviourRequested(event)` is triggered on click.
2. It calculates menu position (`menuX`, `menuY`) relative to the click target.
3. `this.availableBehaviours` is populated by calling `this.behaviourCreator.kinds()`.
4. `this.isAddBehaviourMenuOpen` is set to true.
5. `onBehaviourSelected(behaviour)` calls `this.behaviourCreator.add([this.entity], behaviour)` to add the behaviour to the entity.

## Changing it
### Modifying Property Visibility
1. Update the `excludeProperties` array in the constructor or directly in the class definition.
2. Ensure that any new properties you wish to hide are added to this list.

### Changing the Property Mapping Logic
1. Modify `mapProperty(entity: SceneEntity, key: string)` to alter how a raw entity property is transformed into an `ITargetProperty`.
2. If the logic depends on external state, ensure that `this._enums` is correctly populated in the constructor.

### Implementing a Custom Change Handler
1. Override `onDefaultChange()` if you need custom logic for a specific property type change, replacing the current implementation which throws an error.

### Altering Prefab Linking Behavior
1. To change how prefab overrides are applied or reverted, modify the logic within `run()` or the calls to `this.links.revert(root)` and `this.links.applyToPrefab(root)`.
2. If the error handling needs adjustment, modify the `catch` block within `run()`, potentially changing the notification call to `this.explorer.notify(...)`.

## Contracts & pitfalls
- The `targetEntity` setter relies on `entity.className` to determine if it is a 'Scene' entity, which affects internal state (`_isScene`).
- `countOverrides()` must only be called once per `instanceRoot` to prevent redundant API calls; this is managed by `this.countedFor`.
- `onValueChanged` and `onColorChanged` directly mutate the underlying `SceneEntity` instance (`this.entity[key] = value`), meaning external systems relying on immutable state must account for direct mutation.
- The `run` helper manages `prefabBusy` state; if an asynchronous action fails, `this.countedFor` is reset in the `finally` block.
- `isTerrainPart(behaviour)` relies on the external function `isTerrainPart(this.entity, behaviour)` from `[editor/scene/entities/terrain-parts.ts]`.

## Configuration
No configuration.
