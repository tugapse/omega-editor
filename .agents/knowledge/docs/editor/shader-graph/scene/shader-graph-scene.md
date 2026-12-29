# ShaderGraphScene (`src/editor/shader-graph/scene/shader-graph-scene.ts`)

This file manages the application and refreshing of shader graphs onto scene entities' meshes, handling the necessary rendering setup and history tracking.

## Look here to
- How do I apply a shader graph to a specific entity's mesh and track it for undo/redo?
- What is the process for forcing all scene materials using a specific shader graph URI to update after a save?
- How is the `GraphMaterial` constructed when applying a shader graph?
- Where is the logic to decide between `GraphUnlitShader` and `GraphShader` based on the graph mode?

## Not here
- The definition of `CompiledShaderGraph` or `GraphMaterial` itself (these are imported from `omega-game-engine`).
- The implementation details of history tracking (handled by `HistoryEntry` from [editor/scene/history/scene-history.service.md](/editor/scene/history/scene-history.service.md)).
- The core rendering context setup (the `WebGL2RenderingContext` is passed in).

## How it works
### Applying a Shader Graph to an Entity
1. `applyShaderGraph` retrieves the `MeshRendererBehaviour` from the `SceneEntity`.
2. It checks if the entity has mesh data; if not, it returns `null`.
3. It saves the renderer's current shader (`before`).
4. A new `GraphMaterial` is created, setting its `graphUri` and `graph` to the provided compiled graph.
5. If the previous material had a color, it is cloned and preserved on the new material.
6. `shaderFor` determines the correct `Shader` type (`GraphUnlitShader` or `GraphShader`) based on `compiled.mode`.
7. `use` applies the new shader to the renderer and awaits its initialization.
8. A `HistoryEntry` is returned, containing undo/redo functions that swap the shader back to `before` or forward to the new state.

### Refreshing Scene Shader Graphs
1. `refreshShaderGraph` first removes any existing shaders associated with the `uri` from `Resources.for(gl).shaders`.
2. It iterates through all entities in the `scene`.
3. For each entity, it checks its behaviours for `MeshRendererBehaviour`.
4. It filters these renderers to only process those whose material is an instance of `GraphMaterial` and whose `graphUri` matches the input `uri`.
5. The material's `graph` is updated to the new `compiled` graph.
6. It checks the shader type: if it matches the expected type (`GraphUnlitShader` or `GraphShader`), it calls `shader.rebuild()`; otherwise, it calls `use` to apply the new shader.
7. The global counter `refreshed` is incremented.
8. The total count of changed renderers is returned.

## Changing it
### Modifying Shader Selection Logic
1. Change the condition inside `shaderFor` to alter which shader is instantiated based on `compiled.mode`.
2. Ensure the corresponding logic in `refreshShaderGraph` (the check `compiled.mode === 'unlit' ? GraphUnlitShader : GraphShader`) is updated to match the new selection criteria.

### Changing Undo/Redo Behavior in `applyShaderGraph`
1. Modify the logic within `applyShaderGraph` to capture different state information (e.g., not just `before.material.color`) before applying the new shader.
2. Update the `undo` and `redo` functions returned in the `HistoryEntry` to use the new state capture/restoration logic.

## Contracts & pitfalls
- `applyShaderGraph` assumes that if `renderer.mesh?.meshData` exists, the renderer is capable of receiving a shader.
- `refreshShaderGraph` relies on the assumption that if a material is a `GraphMaterial` and its `graphUri` matches, it should be updated.
- The `refreshed` signal is a global counter; its incrementing in `refreshShaderGraph` is the mechanism that signals downstream systems that a graph update has occurred.
- The undo/redo mechanism in `applyShaderGraph` requires the original shader state (`before`) to be fully functional for restoration.

## Configuration
No configuration.
