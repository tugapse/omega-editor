# MeshSlot (`src/editor/inspectors/mesh-slot/mesh-slot.ts`)

This component manages the selection of a mesh for a renderer, allowing selection either via a pre-set URI, a primitive's inherent mesh, or by browsing models from the project's assets.

## Look here to
- How do I trigger the model browsing list for a mesh slot?
- Where is the logic to handle dropping an asset onto the mesh slot?
- How can I change the display name when a mesh URI is present?
- What is the flow when a model has only one mesh versus multiple meshes?
- How is the list of available models populated from the project assets?

## Not here
- Asset listing logic: Handled by the asset service ([app/api/services/asset.service.md]).
- Dragging asset type definition: Defined in ([editor/assets/texture-refs.md]).
- Active project context: Sourced from ([editor/core/editor-state.service.md]).
- Core editor context: Provided by ([editor/core/editor.service.md]).

## How it works
### Initializing the Slot
1. The component initializes by injecting `AssetService`, `EditorStateService`, and `EditorService`.
2. The `displayName` getter determines the displayed name based on whether `meshUri` or `hasOwnMesh` is set.

### Opening the Mesh Selection List
1. Calling `toggle(event)` stops propagation, checks if already open, resets search/error states, and calls `loadModels()`.
2. `loadModels()` retrieves the active project ID from `EditorStateService` and calls `AssetService.listAssets(projectId)` to fetch assets.
3. Upon successful asset retrieval, it filters for models, populates `MeshSlot.modelNames`, and sets the component's `models` signal.

### Selecting a Model
1. Calling `pickModel(model, event)` sets `isLoading` to true.
2. It attempts to fetch the model data using `Resources.for(this.editor.gl).getModel(model.uri)`.
3. If successful, it creates `MeshChoice` objects, updates `MeshSlot.modelNames` and `MeshSlot.meshNames`, and checks the count of resulting meshes.
4. If one mesh exists, it calls `choose()` immediately.
5. If multiple meshes exist, it sets the `meshes` signal, sets `openModel` to the selected model, and keeps the list open.
6. If an error occurs during model reading, it sets the `error` signal.

### Selecting a Mesh
1. Calling `choose(mesh, event)` closes the slot (`isOpen.set(false)`) and emits the `meshSelected` event with the mesh's URI.

### Dropping an Asset
1. `onDragOver` and `onDragLeave` manage the `isDragOver` state based on `OMEGA_ASSET_DRAG_TYPE`.
2. `onDrop(event)` retrieves the raw data using `OMEGA_ASSET_DRAG_TYPE`, parses it as `DraggedAsset`, and validates if it is a model file using `MeshChoices.isModel()`.
3. If valid, it calls `pickModel` using the asset's URI.

## Changing it
### Changing the Model Loading Source
1. Modify `loadModels()` to use a different source for project assets instead of `this.assets.listAssets(projectId)`.
2. Ensure the new source provides data structure compatible with `index.assets` containing assets with `id` and `filename`.
3. Update the filtering logic within `loadModels()` to correctly identify models based on the new source's metadata.

### Altering Mesh Selection Behavior
1. Modify `pickModel()` to change the condition under which `choose()` is called (e.g., changing from `meshes.length === 1` to a different threshold).
2. If the selection logic changes, update the associated UI logic in `mesh-slot.html` to reflect the new state transitions.
3. Verify that `MeshSlot.remember` correctly updates the static name maps for subsequent operations.

## Contracts & pitfalls
- The component relies on `Resources.for(this.editor.gl)` successfully resolving the model data; failure results in an error state being shown.
- Static name maps (`modelNames`, `meshNames`) must be updated via `MeshSlot.remember` after any successful model load or mesh selection to ensure display names are correct across the application.
- The `onDrop` handler strictly requires the dropped data to be parseable as `DraggedAsset` and validated as a model file via `MeshChoices.isModel()`.
- The component uses `ChangeDetectionStrategy.Eager`, meaning state changes from signals will trigger immediate updates, which is expected behavior for this inspector.

## Configuration
No configuration.
