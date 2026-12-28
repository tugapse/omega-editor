# TerrainInspectorStateService (`src/editor/terrain/inspector/terrain-inspector.state.ts`)

This service manages the component-scoped state and viewport bridge for the Terrain Inspector, persisting UI memory per terrain instance while coordinating interactions with editor services.

## Look here to
- How to load or save the UI state (tab, brush settings, etc.) for a specific terrain instance.
- Where to modify the default brush settings or terrain layer selection.
- How to trigger a preview redraw when relief or biome settings change.
- How to initiate or cancel a long-running terrain generation or erosion job.
- Where to hook into the terrain chunk painting process via the viewport.

## Not here
- The definition of terrain tools or their specific behaviors ([editor/terrain/tools/terrain-edit.behaviour.md]).
- The logic for generating terrain geometry or applying erosion ([editor/terrain/jobs/frame-job.md], [editor/terrain/jobs/terrain-lock.ts]).
- The structure of terrain layers or material properties ([editor/terrain/tools/terrain-edit.behaviour.md]).
- The specific implementation of biome color lookups ([editor/terrain/relief/biome-editor.md]).

## How it works
### Initialization Flow
1. `TerrainInspectorStateService` is instantiated and receives `EditorService`.
2. `init(terrain, onChanged)` is called, setting `this.terrain`.
3. A `ReliefMask` is retrieved or created for `this.terrain` and fitted to its resolution.
4. Heightmap state is loaded if a source exists for `this.terrain`.
5. State is loaded from the module-level `memory` WeakMap if available; otherwise, it initializes from `this.terrain.relief`.
6. A subscription is established to `editorService.terrainHistoryChanged` to update `this.layer` on undo.
7. If `this.tab` is "chunks", `publish()` is called to update the editor tool.

### State Persistence Flow
1. `destroy()` is called to clean up subscriptions.
2. The current state (`this.tab`, `this.brush`, etc.) is serialized and stored in the module-level `memory` WeakMap keyed by `this.terrain`.
3. If the terrain tool is still active, `this.editorService.terrainTool.next(null)` is called to clear the tool.

### Long Job Execution Flow
1. `runJob(kind, steps)` is called, setting `this.job` to track the job state.
2. A `FrameJob` is created, which updates `this.job.progress` and calls `this.onChanged()` periodically (every 200ms) to trigger UI updates.
3. `TerrainLock.hold(this.terrain, handle)` is awaited, which blocks until the job completes or is cancelled.
4. In `finally`, `this.job` is reset to `null` and `this.onChanged()` is called.

### Viewport State Publication Flow
1. Any state change (e.g., `setTab`, `setBrushValue`, `toggleMask`) calls `this.publish()`.
2. `publish()` emits an object containing the current state (`this.tool`, `this.brush`, etc.) through `this.editorService.terrainTool`.

## Changing it
### Modifying Terrain Chunk Generation Logic
1. Update `addOrGrowChunk(cx, cz)` to change how `this.terrain.growChunk` is called or how `this.erosion` is applied.
2. Ensure any changes to `this.terrain.relief` or `this.reliefOptions()` are reflected in the UI by calling `this.notifySceneEdited()` or `this.onChanged()`.

### Implementing a New Terrain Tool
1. Define a new `TerrainTool` implementation in `terrain-edit.behaviour.ts`.
2. Update `setTool(tool)` to handle the new tool type.
3. Implement logic in `publish()` to correctly serialize the new tool's state into the emitted object.

### Changing Initial Heightmap Defaults
1. Modify the `hmOptions` object initialization within `init()` or update the default values in `HeightmapTerrainOptions` in `heightmap-terrain.ts`.
2. Ensure `init()` correctly reads these new defaults if no loaded heightmap exists.

## Contracts & pitfalls
- The module-level `memory` WeakMap relies on the `TerrainBehaviour` instance remaining stable for state retrieval.
- `init()` assumes `this.terrain.settings.resolution` is valid when creating `ReliefMask`.
- `publish()` relies on `editorService.terrainTool` being a writable stream that consumers are listening to.
- `runJob` requires `TerrainLock.hold` to manage concurrency; failure to respect the lock will lead to inconsistent terrain state.
- `destroy()` must be called to prevent memory leaks from the `historySub` subscription.

## Configuration
No configuration.
