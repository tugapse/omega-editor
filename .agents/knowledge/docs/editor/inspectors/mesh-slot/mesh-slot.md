# MeshSlot (`src/editor/inspectors/mesh-slot/mesh-slot.ts`)

This component manages the selection of a mesh for a renderer, allowing selection either via a direct URI input or by browsing available models and their constituent meshes.

## Look here to
- How to trigger the mesh selection dropdown/panel?
- Where is the logic for loading all available models in the project?
- How to handle dropping a model asset onto the mesh slot?
- What are the inputs (`meshUri`, `hasOwnMesh`) that control the slot's display state?
- How to programmatically select a specific mesh URI?

## Not here
- The definition of `DraggedAsset` or `OMEGA_ASSET_DRAG_TYPE`: found in [editor/assets/texture-refs.md](/editor/assets/texture-refs.md).
- The service responsible for listing project assets: [AssetService](/app/api/services/asset.service.md).
- The active project ID retrieval logic: [EditorStateService](/editor/core/editor-state.service.md).

## How it works
### Initializing the Slot
1. The component initializes by injecting `AssetService`, `EditorStateService`, and `EditorService`.
2. The `displayName` getter determines the displayed text based on whether `meshUri` is set or if `hasOwnMesh` is true.
3. The `isEmpty` getter checks if both `meshUri` and `hasOwnMesh` are false.

### Opening the Selector Panel
1. Calling `toggle(event)` stops propagation, checks if already open, resets search/error states, and sets `isOpen` to true.
2. If opening, `loadModels()` is called to populate the initial list of models.

### Loading Models
1. `loadModels()` retrieves the `projectId` from `EditorStateService.activeProject()`.
2. It calls `assets.listAssets(projectId)` to get all assets for the project.
3. It filters these assets to find models (`MeshChoices.isModel(a)`), maps them to `ModelChoice` objects, and updates the static `MeshSlot.modelNames` map and the component's `models` signal.

### Selecting a Model and Viewing Meshes
1. `pickModel(model)` is called when a model is selected from the list.
2. It calls `Resources.for(this.editor.gl).getModel(model.uri)` to fetch the model data.
3. If successful, it creates `MeshChoice` objects, updates the static `MeshSlot.meshNames` map, and checks if the model has exactly one mesh.
4. If one mesh, it calls `choose()` immediately. If multiple, it sets `openModel` and populates `meshes`, keeping the panel open.
5. If fetching fails, it sets an error state via `tr('error.model_unreadable', ...)`.

### Selecting a Mesh
1. `choose(mesh)` is called to finalize selection.
2. It emits the `mesh.uri` via `meshSelected` and closes the panel (`isOpen.set(false)`).

### Drag and Drop
1. `onDragOver(event)` checks if the dragged item type matches `OMEGA_ASSET_DRAG_TYPE` and sets `isDragOver` to true.
2. `onDrop(event)` retrieves the raw data, parses it into a `DraggedAsset`, and if it is a model, calls `pickModel` using the asset's URI.

## Changing it
### Modifying Model Loading Behavior
1. Update `loadModels()` to change how `assets.listAssets(projectId)` is called or how the resulting assets are filtered.
2. If changing filtering logic, ensure the mapping to `ModelChoice` remains compatible with `MeshChoices.isModel(a)`.

### Changing Mesh Selection Flow
1. Modify `pickModel()` to alter the logic when `meshes.length === 1` vs. `meshes.length > 1`.
2. If changing the single-mesh behavior, ensure `this.choose(meshes[0])` correctly emits the URI.

## Contracts & pitfalls
- The component relies on `Resources.for(this.editor.gl).getModel(model.uri)` succeeding for model selection; failure results in an error state being displayed.
- The static maps (`modelNames`, `meshNames`) are used across instances via `MeshSlot.remember()`; ensure consistency if multiple instances interact with the same data.
- The `onDrop` handler strictly requires the dropped asset to be a model file, otherwise it logs a warning and exits.
- The `meshSelected` output expects a string URI corresponding to a mesh.

## Configuration
No configuration.
