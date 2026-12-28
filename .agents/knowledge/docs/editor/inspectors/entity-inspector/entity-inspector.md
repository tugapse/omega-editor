# EntityInspector (`src/editor/inspectors/entity-inspector/entity-inspector.ts`)

This component is responsible for displaying and managing all properties and attached behaviours of a selected `SceneEntity` within the editor interface.

## Look here to
- How to change the list of properties displayed in the inspector for a given entity.
- How to implement custom logic for a new type of entity property or behaviour.
- Where to find the logic for applying or reverting entity overrides when dealing with prefabs.
- How to add a new behaviour to an entity via the context menu.
- What properties are automatically excluded from the inspector display.

## Not here
- The definition or implementation of individual behaviours (e.g., `TerrainBehaviour`, `ColliderBehaviour`). These are defined in `omega-game-engine`.
- The specific UI components used for editing properties (e.g., `TextInputInspector`, `ColorInspector`). These are imported components.
- The logic for asset file navigation or selection, which is handled by `AssetsExplorerService` ([editor/assets/explorer/assets-explorer.service.md]).

## How it works
### Initializing and Preparing Properties
1. The component is initialized, setting up default exclusions in `excludeProperties` and initializing injected services.
2. When `targetEntity` is set via the `@Input()`, `_isScene` is determined, and `prepareProperties(entity)` is called.
3. `prepareProperties` iterates over `Object.keys(entity)`, filters keys using `isPropertyValid` (checking for non-private status and exclusion), and maps valid keys to `ITargetProperty` objects via `mapProperty`.

### Handling Property Changes
1. When a property value changes via a generic control, `onValueChanged` is called, which directly sets the value on `this.entity[entityProperty.key]` and updates the property model.
2. When an enum changes, `onEnumChange` updates the entity property and requests a canvas resize.
3. When a default property changes, `onDefaultChanged` updates the entity property and requests a canvas resize.

### Prefab Interaction Flow
1. To count overrides, `countOverrides()` is called, which calls `links.overrideCount(root)` on the instance root to determine `prefabOverrideCount`.
2. To show the prefab asset, `showPrefab()` uses `prefabFile` (derived from `prefabRoot?.prefabUri`) to navigate and select the file in the Asset Explorer.
3. To revert overrides, `revertPrefab()` calls `links.revert(root)` within the protected `run` method, which manages `prefabBusy` state.
4. To apply overrides, `applyToPrefab()` calls `links.applyToPrefab(root)` within the protected `run` method.

### Adding Behaviours Flow
1. When `onAddBehaviourRequested` is triggered, the component retrieves available behaviours using `behaviourCreator.kinds()` and sets `isAddBehaviourMenuOpen` to true.
2. When a behaviour is selected via `onBehaviourSelected`, `behaviourCreator.add([this.entity], behaviour)` is called to attach the behaviour to the entity.

## Changing it
### Modifying Property Display Logic
1. Update `isPropertyValid(key)` if new properties need to be shown or hidden based on criteria other than the exclusion list.
2. Modify `mapProperty` if a new type of property requires different structuring in the resulting `ITargetProperty`.

### Implementing a New Behaviour Inspector
1. Define the new behaviour type in `omega-game-engine` (external to this file).
2. Add the new behaviour type to the `TERRAIN_PARTS` array if it is a terrain part, or add specific checks (e.g., `isAudio`, `isRenderer`) if it requires a dedicated inspector.
3. Ensure the new behaviour is registered with `BehaviourCreatorService` so it appears in the menu accessible via `onAddBehaviourRequested`.

### Changing Prefab Override Behavior
1. Modify the `run` method to incorporate new error handling or state management logic around the asynchronous prefab operations.
2. Adjust the logic within `countOverrides` if the definition of "instance root" or "override count" needs refinement.

## Contracts & pitfalls
- The component relies on `this.entity` being correctly set via the `targetEntity` input to function; if `entity` is null, property preparation and change handling will fail or do nothing.
- Prefab operations (`revertPrefab`, `applyToPrefab`) are asynchronous and rely on the state managed by `PrefabLinkService` ([editor/assets/explorer/prefab-link.service.md]).
- The `run` method handles errors from prefab operations by notifying the user via `AssetsExplorerService` ([editor/assets/explorer/assets-explorer.service.md]) using the translated error message.
- `onValueChanged` and `onColorChanged` both call `editorService.requestCanvasResize()`, meaning any change to a primitive property triggers a UI redraw request.
- The `excludeProperties` list must be kept in sync with any properties that should never be exposed in the inspector.

## Configuration
No configuration.
