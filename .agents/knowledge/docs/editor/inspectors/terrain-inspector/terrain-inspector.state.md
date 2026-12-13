# TerrainInspectorStateService (`src/editor/inspectors/terrain-inspector/terrain-inspector.state.ts`)

This service manages the state and viewport bridge for the Terrain Inspector, persisting UI memory across sessions and coordinating terrain modifications with the editor environment.

## Look here to
- How to load or restore the UI state (tab, brushes, settings) when opening the Terrain Inspector for a specific terrain.
- Where to update the terrain's state when the user interacts with the viewport via the inspector tools.
- How to trigger a redraw of the preview canvases when relief or biome settings are modified.
- What data structures are used to persist the inspector's state when it is closed.

## Not here
- The definition of terrain behaviors like `TerrainErosionBehaviour` or `TerrainVegetationBehaviour` ([editor/behaviours/scene-editor/terrain-edit.behaviour.md]).
- The logic for generating heightmaps or defining biome colors ([editor/scene/terrain-generator.ts](/editor/scene/terrain-generator.md)).
- The core resource loading mechanism ([editor/services/editor-resource-loader.service.ts](/editor/services/editor-resource-loader.service.md)).

## How it works
### Initialization and State Loading
1. `init(terrain, onChanged)` is called, setting the `terrain` object and the callback `onChanged`.
2. The `cave` state is initialized using `emptyCaveDraft` if not present in memory.
3. It checks `heightmapSources.get(this.terrain)` to load `this.heightmap` and `this.hmOptions` if a source exists.
4. It attempts to retrieve `InspectorMemory` from the module-level `memory` WeakMap using `this.terrain`.
5. If memory exists, state variables (`tab`, `brush`, `relief`, etc.) are loaded from the memory object, applying necessary cloning (`cloneBiomeOptions`).
6. If no memory exists, it checks `this.terrain.relief` to initialize `this.relief` and `this.biomes` from the terrain object itself.
7. It subscribes to `this.editorService.terrainHistoryChanged` to ensure state updates upon external history changes.
8. If the initial `tab` is 'chunks', it sets `this.tool` to 'chunks' and calls `publish()`.

### Publishing Tool State
1. `publish()` is called whenever a relevant state change occurs (e.g., `setTab`, `setBrushValue`).
2. It constructs a comprehensive tool object containing `terrain`, `tool`, `layer`, `brush`, `step`, `stampShape`, `cave`, and `chunks` state.
3. This object is passed to `this.editorService.terrainTool.next()`, updating the editor's active tool state.

### Chunk Biome Painting Flow
1. `setBiomeBrush(k)` is called to select a biome brush.
2. If a biome is selected (`k !== null`), `this.chunkTool.paintBiome` is set to a function that calls `paintChunkBiome(cx, cz)`.
3. `paintChunkBiome(cx, cz)` checks if a biome is selected and if the grid has a cell at `(cx, cz)`.
4. If valid, `this.terrain.setChunkBiome(cx, cz, this.biomeBrush)` is called, followed by `this.terrain.refreshBiomes()` and `this.onChanged()`.

### Chunk Growth Flow
1. `addOrGrowChunk(cx, cz)` is called when the chunk tool is active.
2. If `this.growRelief` is true and the grid has chunks, it calls `this.terrain.growChunk()`, passing in a height field derived from `this.reliefOptions()`.
3. If growth occurs, it checks for and applies erosion using `this.erosion?.onGrow`.
4. Otherwise, it calls `this.terrain.addChunk(cx, cz)`.

## Changing it
### Modifying Terrain State Persistence
1. Update the structure of `InspectorMemory` interface if new state variables need to be saved.
2. Modify the logic within `init()` to read the new state variables from the memory object.
3. Modify the logic within `destroy()` to write the new state variables into the memory object.

### Changing Default Brush Behavior
1. Update the default values in the `TerrainInspectorStateService` constructor for `brush` or `relief`.
2. If the change should apply to existing terrains, modify the logic in `init()` to use the new default when memory is absent.

### Altering Chunk Growth Logic
1. Modify the conditional check `if (this.growRelief && this.terrain.grid.count)` within `addOrGrowChunk`.
2. If the growth calculation needs modification, adjust the arguments passed to `this.terrain.growChunk()` or the logic applied by `this.erosion?.onGrow`.

## Contracts & pitfalls
- The `memory` WeakMap relies on the `TerrainBehaviour` object reference remaining stable throughout the inspector's lifecycle for correct state retrieval.
- `this.onChanged` must be a stable callback provided by the caller, as it is used to notify external systems when state changes occur.
- When loading memory, the code assumes that `this.layers` array exists and is correctly sized for `Math.min(m.layer, Math.max(this.layers.length - 1, 0))` to prevent index errors.
- The `previewChanged$` Subject must be completed in `destroy()` to prevent memory leaks.

## Configuration
No configuration.
