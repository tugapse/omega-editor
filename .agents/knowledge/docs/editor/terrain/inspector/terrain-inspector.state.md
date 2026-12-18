# TerrainInspectorStateService (`src/editor/terrain/inspector/terrain-inspector.state.ts`)

This service manages the component-scoped state and viewport bridge for the TerrainInspector, persisting UI memory per terrain instance across sessions.

## Look here to
- How to initialize the inspector state for a specific `TerrainBehaviour` instance.
- Where to modify the state when the inspector is closed and needs to be saved back to memory.
- How to trigger a preview redraw when relief or biome settings change.
- How to run a long terrain job (like generation or erosion) and track its progress.
- Where to set the active tab or tool for viewport interaction.

## Not here
- The definition of terrain tools or behaviors: see [editor/terrain/tools/terrain-edit.behaviour.md].
- The logic for loading heightmap data: see [editor/terrain/heightmap/heightmap-terrain.md] and [editor/terrain/heightmap/heightmap-file.service.md].
- The implementation of terrain locking during jobs: see [editor/terrain/jobs/terrain-lock.ts].
- The structure of relief options: see [editor/terrain/relief/relief-options.ts].

## How it works
### Initialization Flow
1. `init(terrain, onChanged)` is called, setting the `terrain` instance and the `onChanged` callback.
2. A `ReliefMask` is retrieved or created for the terrain and fitted to its resolution.
3. Heightmap state is loaded if a source exists for the terrain.
4. The service checks the module-level `memory` WeakMap for existing state (`m`).
5. If memory exists, state variables (`tab`, `brush`, `relief`, etc.) are loaded from `m`, applying necessary type conversions (e.g., `Set` creation).
6. If no memory exists, state is initialized from `this.terrain.relief` if available.
7. A subscription is established to `editorService.terrainHistoryChanged` to trigger `onChanged()` upon history changes.
8. If the initial tab is "chunks", the tool is set to "chunks" and `publish()` is called.

### Job Execution Flow
1. `runJob(kind, steps)` is called, creating a `FrameJob` handle.
2. The `job` state is set to track the running job, and `onChanged()` is called.
3. `TerrainLock.hold(this.terrain, handle)` is awaited, blocking until the job completes or is cancelled.
4. In the `finally` block, `this.job` is reset to `null`, and `onChanged()` is called.

### State Publication Flow
1. `publish()` is called when the tool or state changes significantly.
2. It constructs a state object containing the current `tool`, `terrain`, `brush`, `layer`, etc.
3. This object is passed to `editorService.terrainTool.next()`, updating the editor's view of the inspector state.

## Changing it
### Modifying Initial State Loading
1. Modify the logic within `init()` where `memory.get(this.terrain)` is checked.
2. Adjust how state is initialized from `this.terrain.relief` if memory is absent.
3. Ensure that any new state fields added to `InspectorMemory` are also handled in the initialization logic.

### Implementing a New Terrain Tool
1. Define the new tool state structure (e.g., `NewToolState`) mirroring `ShapeToolState` or `MaskToolState`.
2. Add a new property to `TerrainInspectorStateService` to hold this state.
3. Update `setTool(tool)` to handle the new tool type.
4. Update `publish()` to include the new tool state in the emitted object.

### Changing how terrain chunks are added
1. Modify the `addOrGrowChunk(cx, cz)` method.
2. If changing the logic, ensure that the dependency on `this.erosion` is correctly handled (e.g., if the new logic bypasses erosion, remove the `if (er?.onGrow) er.apply([grown])` block).

## Contracts & pitfalls
- The `WeakMap`s (`memory` and `masks`) rely on the `TerrainBehaviour` instance remaining stable for the lifetime of the inspector session; if the terrain object is replaced without destroying the service, state will be lost or corrupted.
- `init()` relies on `this.terrain.settings.resolution` being available when creating a `ReliefMask`.
- `runJob()` requires the caller to handle the `await` and must ensure `cancelJob()` is called if the job is interrupted externally to prevent resource leaks.
- `publish()` must be called after any state change that affects the viewport, otherwise the editor will display stale data.

## Configuration
No configuration.
