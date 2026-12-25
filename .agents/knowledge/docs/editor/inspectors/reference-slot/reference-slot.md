# ReferenceSlot (`src/editor/inspectors/reference-slot/reference-slot.ts`)

This component renders an inspector field that allows linking to either a scene entity or a project prefab, handling selection via click search or drag-and-drop.

## Look here to
- How to change the default reference type from entity to prefab
- Where to modify the logic for displaying the field's name (`displayName`)
- How to trigger the loading of available prefabs for a specific project
- How to handle the drag-and-drop event for entities vs. prefabs
- Where to hook into the selection process to emit the chosen value

## Not here
- The definition of `SceneEntity` or `InspectorReference`: defined in `omega-game-engine`.
- The implementation of asset listing: handled by `app/api/services/asset.service.md`.
- The definition of drag types: found in `editor/assets/texture-refs.ts` and `editor/assets/explorer/asset-drag.md`.
- The core editor state management: managed by `editor/core/editor-state.service.md`.

## How it works
### Initializing Prefab Names
1. The `ReferenceSlot` constructor calls `loadPrefabNames()`.
2. `loadPrefabNames()` checks if an active project exists via `editorState.activeProject()?.id`.
3. If a project exists and the project ID hasn't been processed, it sets `ReferenceSlot.namesProject` and calls `assetService.listAssets(project)`.
4. Upon successful asset listing, it extracts prefabs, calls `ReferenceSlot.rememberNames()` to cache prefab names by ID, and sets the static `prefabNames` signal.

### Opening the Selector
1. Calling `toggle(event)` prevents propagation and checks if the slot is already open.
2. If not open, it clears the search input, sets `isOpen` to true.
3. If `isPrefab` is true, it calls `loadPrefabs()` to fetch choices.
4. If `isPrefab` is false, it immediately populates `choices` using `ReferenceChoices.entities()` against the current scene objects.
5. A timeout focuses the internal search box (`searchBox`).

### Selecting a Value (Click)
1. Calling `choose(value)` sets `isOpen` to false and emits the selected `value` via the `picked` output event.
2. `onSearchKey` handles keyboard input: Escape closes the slot; Enter selects the first item in the `shown` list if available.

### Dropping a Value
1. `onDrop(event)` sets `isDragOver` to false and determines the dropped value by calling either `droppedPrefab(event)` or `droppedEntity(event)` based on `isPrefab`.
2. If a value is successfully determined, it calls `choose(value)`.
3. `droppedPrefab(event)` parses the asset data, validates it as a prefab, calls `ReferenceSlot.rememberNames()` to cache the name, and returns the prefab URI.
4. `droppedEntity(event)` retrieves the entity by UUID from `editorService.scene?.getEntitieByUuid(id)` and validates it against the reference's required behavior using `ReferenceChoices.fits()`.

## Changing it
### Changing the default reference type
1. Modify the `@Input() reference` default value in `ReferenceSlot` to change the default `kind` from `'entity'` to `'prefab'`.
2. Update the logic in `toggle()` to ensure the correct loading path (`loadPrefabs` vs. `ReferenceChoices.entities`) is taken based on the new default.

### Modifying how prefab names are cached
1. Change the logic within `ReferenceSlot.rememberNames()` to use a different data structure than `Map` if the current implementation is insufficient for the new requirement.
2. Ensure that `loadPrefabNames()` and `droppedPrefab()` correctly interact with the new caching mechanism.

## Contracts & pitfalls
- The `value` input must be `SceneEntity` or `string` (for prefab URI) or `null`.
- When dragging, the data transfer types must match `OMEGA_ASSET_DRAG_TYPE` or `OMEGA_ENTITY_DRAG_TYPE` for drop events to fire correctly.
- Prefab names are cached statically (`ReferenceSlot.prefabNames`) per project ID, meaning name lookups rely on the initial successful execution of `loadPrefabNames()`.
- The `displayName` relies on `ReferenceChoices.assetId(this.value)` when `this.isPrefab` is true; if this helper fails to produce an ID, the raw string value is displayed.

## Configuration
No configuration.
