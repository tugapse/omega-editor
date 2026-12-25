# Material Scene (`src/editor/materials/material-scene.ts`)

This file manages the application, sharing, and instancing of material assets across entities within a scene, primarily interacting with `MeshRendererBehaviour`.

## Look here to
- How to apply a specific material asset file to a single entity's mesh renderer.
- How to make all renderers currently using a specific material switch to a shared material asset file.
- How to create a unique, editable copy (instance) of an object's current material for independent modification.
- Where to find the undo/redo logic for material changes.

## Not here
- The definition of `ColorMaterial` or `MaterialAssets` structure; these are imported from `omega-game-engine`.
- The specific logic for rendering or mesh data access; this is handled by `MeshRendererBehaviour`.
- The implementation details of scene history tracking; this is in [editor/scene/history/scene-history.service.md](/editor/scene/history/scene-history.service.md).

## How it works
### Applying a Material Asset to an Entity
1. Check if the entity has a `MeshRendererBehaviour` and if that renderer has mesh data.
2. Store the renderer's current shader (`before`).
3. Call `renderer.useMaterialAsset(uri)` to apply the new material asset.
4. Return a `HistoryEntry` containing the undo action (restoring `before`) and redo action.

### Sharing a Material Across Renderers
1. Use `renderersOf(scene)` to find all renderers in the scene.
2. Filter these renderers to find those whose current shader material matches the input `material`.
3. Iterate over the found renderers and call `renderer.useMaterialAsset(uri)` for each one.
4. Return the array of modified renderers.

### Instancing a Material
1. Store the renderer's current shader (`before`).
2. Extract the `ColorMaterial` from the current shader and get its `assetUri`.
3. Parse the existing material using `MaterialAssets.parse(MaterialAssets.text(shared), '')`.
4. Generate a new shader using `MaterialAssets.shaderFor(gl, copy, before.toJsonObject())`.
5. Set the renderer's shader to the newly created `shader`.
6. Return a `HistoryEntry` allowing undo (restoring the original material asset) and redo (setting the new shader).

## Changing it
### Modifying `applyMaterialAsset` behavior
1. Change the logic inside `applyMaterialAsset` to handle cases where `renderer.mesh?.meshData` is null differently than returning `null`.
2. If changing the return type, ensure any caller expecting `HistoryEntry | null` is updated.

### Altering `shareMaterial` selection criteria
1. Modify the filtering logic within `shareMaterial` to check for a different property on the renderer instead of `r.shader?.material === material`.
2. Ensure the new condition is compatible with the structure provided by `renderersOf(scene)`.

## Contracts & pitfalls
- `applyMaterialAsset` requires the entity to possess a `MeshRendererBehaviour` with valid `meshData` to proceed; otherwise, it returns `null`.
- `instanceMaterial` relies on `before.material` being a `ColorMaterial` to successfully extract `shared.assetUri`.
- The undo logic in `applyMaterialAsset` relies on `renderer.useShader(before)` correctly restoring the previous state.
- `shareMaterial` assumes that `renderersOf(scene)` provides all relevant renderers for the given `scene`.

## Configuration
No configuration.
