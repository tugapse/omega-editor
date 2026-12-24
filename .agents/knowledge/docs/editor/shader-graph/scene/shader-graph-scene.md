# Shader Graph Scene (`src/editor/shader-graph/scene/shader-graph-scene.ts`)

This file manages the application and refreshing of compiled shader graphs onto entities within a scene, handling the necessary rendering setup and history tracking.

## Look here to
- How do I apply a specific compiled shader graph to a scene entity?
- What is the process for updating all materials in a scene that reference a saved shader graph?
- How can I ensure the correct shader type (Unlit vs. standard) is used based on the graph's mode?
- Where is the undo/redo logic implemented when applying a shader graph?

## Not here
- The definition of `CompiledShaderGraph` or `GraphMaterial`: these are imported from `omega-game-engine`.
- The implementation of history tracking: this file uses `HistoryEntry` from [editor/scene/history/scene-history.service.md].
- The specific rendering logic for `GraphUnlitShader` or `GraphShader`: these are instantiated but defined elsewhere.

## How it works
### Applying a Shader Graph to an Entity
1. `applyShaderGraph` is called with the necessary context (GL context, entity, URI, compiled graph, label).
2. It retrieves the `MeshRendererBehaviour` from the `SceneEntity`. If no renderer or mesh data exists, it returns `null`.
3. It captures the entity's current shader (`before`).
4. A new `GraphMaterial` is created, populated with the `uri` and `compiled` graph. The color from the previous material is preserved if available.
5. `shaderFor` determines the correct `Shader` type (`GraphUnlitShader` or `GraphShader`) based on `compiled.mode`.
6. `use` is called to set the new shader on the renderer and await its initialization.
7. A `HistoryEntry` object is returned, containing functions to revert (`undo`) and reapply (`redo`) the shader change using the captured `before` and `after` states.

### Refreshing Scene Shader Graphs
1. `refreshShaderGraph` begins by removing any existing shaders associated with the given `uri` from `Resources.for(gl).shaders`.
2. It iterates over all entities in the provided `scene` (if present).
3. For each entity, it filters for `MeshRendererBehaviour` instances.
4. It checks if the renderer's current material is a `GraphMaterial` and if its `graphUri` matches the input `uri`. If not, it skips.
5. The material's `graph` is updated to the new `compiled` graph.
6. It determines the required shader type (`GraphUnlitShader` or `GraphShader`) based on `compiled.mode`.
7. If the existing shader matches the required type, `shader.rebuild()` is called; otherwise, `use` is called to apply the new shader constructed by `shaderFor`.
8. A counter is incremented for every renderer that was modified.

## Changing it
### Modifying Shader Application Logic
1. Adjust the logic within `applyShaderGraph` if the color preservation logic needs modification (e.g., changing how `before.material.color` is handled).
2. Ensure the `HistoryEntry` structure remains compatible with the expectations of the history service ([editor/scene/history/scene-history.service.md]).

### Altering Scene-Wide Shader Updates
1. Change the iteration logic in `refreshShaderGraph` if certain entity types should be excluded from the refresh process.
2. Modify the shader rebuilding step: if `shader.rebuild()` is insufficient, replace it with a direct call to `use` within `refreshShaderGraph`.

## Contracts & pitfalls
- `applyShaderGraph` relies on the `MeshRendererBehaviour` having a valid `meshData` property for the operation to proceed.
- The `undo` function in the returned `HistoryEntry` must correctly restore the state captured in `before` using `use(renderer, before)`.
- `refreshShaderGraph` assumes that if a material's `graphUri` matches, it should be updated, even if other properties might need manual synchronization.
- The logic in `refreshShaderGraph` relies on `Resources.for(gl).shaders.remove(uri)` to clear old references before applying the new graph.

## Configuration
No configuration.
