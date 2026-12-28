# TerrainStrokesService (`src/editor/terrain/history/terrain-strokes.service.ts`)

This service manages the recording and playback of terrain modifications (strokes) within the scene's history, synchronizing terrain state changes with the global scene history.

## Look here to
- How to start and stop listening for user input events that trigger terrain strokes.
- Where to adjust the history limit for terrain strokes based on scene size.
- How to manually trigger an undo or redo action for a specific terrain entity.
- What happens when a terrain entity is deleted and then re-added to the scene.

## Not here
- The definition of a `TerrainBehaviour` or `SceneEntity` itself; these are managed by the engine.
- The logic for calculating the actual terrain changes; this service only records the *fact* of the change.
- The implementation details of how `TerrainLock` determines if a job is busy ([editor/terrain/jobs/terrain-lock.md](/editor/terrain/jobs/terrain-lock.md)).
- The translation strings used for history labels ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Starting the Stroke Listener
1. `start()` is called, which calls `stop()` to clear previous listeners.
2. Event listeners for 'pointerdown' and 'keydown' are added to `window` to trigger `find()`.
3. A subscription is set up to listen to `editor.onSceneUpdated`, which also calls `find()`.
4. `this.history.beforeStep(find)` is called, and `this.history.waitWhile(() => this.busy)` is initiated to manage history state during active strokes.

### Finding and Recording Terrain Changes
1. `find()` is called, which first checks if the current `scene` matches `this.scene`; if not, `this.known` is cleared.
2. It iterates over `scene?.objects`, checking each for a `TerrainBehaviour`.
3. If a terrain is found and it is different from the previously known terrain (`was`), the service updates its state.
4. If `was` exists and the history allows, `terrain.takeOver(was)` is called for deleted/re-added terrains.
5. The terrain's history limit is set based on scene grid size vs. `LARGE` constant.
6. `history.onRecorded` is set to call `record(entity.uuid, entity.name)` upon terrain recording.

### Recording a Stroke
1. `record(uuid, name)` calls `this.edits.flush()` to get the changes (`same`).
2. A `HistoryEntry` is created, defining undo/redo actions that call `this.step()`.
3. If `same` is true (changes were flushed), `this.history.extendLast(entry)` is called; otherwise, `this.history.record(entry)` is called.

### Executing Undo/Redo
1. `step(uuid, way)` retrieves the entity using `scene.getEntitieByUuid(uuid)`.
2. It verifies that the terrain still supports the requested action (`way()`) via `entity.getBehaviour(TerrainBehaviour)?.[way]()`.
3. If successful, it emits events via `this.tree.onEntitySelected.emit(entity)` and `this.editor.terrainHistoryChanged.emit()`, and emits the scene update event.

## Changing it
### Adjusting History Size Threshold
1. Modify the `LARGE` constant or `KEPT_WHEN_LARGE` constant in the file.
2. If changing the logic for when history limits are applied, verify the interaction with `SceneHistoryService.LIMIT` ([editor/scene/history/scene-history.service.md](/editor/scene/history/scene-history.service.md)).

### Modifying Stroke Trigger Events
1. Change the array passed to the `for...of` loop in `start()` (currently `['pointerdown', 'keydown']`).
2. Ensure that any new event listener added has its corresponding cleanup function added to `this.stops`.

## Contracts & pitfalls
- The service relies on `this.editor.scene` being available and stable during `find()`; if `scene` changes unexpectedly, `this.known` is cleared.
- The `busy` state relies on `TerrainLock.isBusy(t)` and `t.history.isOpen` being accurate representations of ongoing work.
- The undo/redo mechanism relies on the entity retrieved via `scene.getEntitieByUuid(uuid)` still possessing the expected `TerrainBehaviour`.
- The history limit calculation uses `grid.count * (grid.settings.resolution + 1) ** 2` which must accurately reflect the ground size for the terrain entity.

## Configuration
No configuration.
