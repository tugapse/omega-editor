# SceneHistoryService (`src/editor/services/scene-history.service.ts`)

This service manages the undo/redo history stack for the scene's structure, tracking changes like entity additions, deletions, and movements.

## Look here to
- How to record a new change in the scene history stack
- How to execute an undo operation on the scene structure
- How to execute a redo operation on the scene structure
- Where to find the current state of whether undo or redo is possible
- How to reset the entire scene history
- What happens if an undo/redo step fails during execution

## Not here
- The definition of what constitutes a scene change (this is handled by the `HistoryEntry` interface).
- The specific logic for entity manipulation (this is encapsulated within the `undo()` and `redo()` methods of the `HistoryEntry`).

## How it works
### Recording a Scene Change
1. Call `record(entry: HistoryEntry)` with a new change entry.
2. The entry is appended to the `done` signal, truncated to `SceneHistoryService.LIMIT` (50).
3. The `undone` signal is reset to an empty array.
4. The `version` signal is incremented.

### Performing Undo
1. Check if `canUndo` is true and `busy` is false.
2. Retrieve the last entry from the `done` signal.
3. Call `run(entry, entry.undo(), ...)`:
    a. Set `busy = true`.
    b. Execute `entry.undo()`.
    c. If successful, update `done` by removing the last element and push the entry to `undone`.
    d. Increment `version`.
    e. Set `busy = false`.
4. If `entry.undo()` throws, `clear()` is called, and the error is rethrown.

### Performing Redo
1. Check if `canRedo` is true and `busy` is false.
2. Retrieve the last entry from the `undone` signal.
3. Call `run(entry, entry.redo(), ...)`:
    a. Set `busy = true`.
    b. Execute `entry.redo()`.
    c. If successful, update `undone` by removing the last element and push the entry to `done`.
    d. Increment `version`.
    e. Set `busy = false`.
4. If `entry.redo()` throws, `clear()` is called, and the error is rethrown.

### Clearing History
1. Call `clear()` to set both `done` and `undone` signals to empty arrays.

## Changing it
### Increasing History Limit
1. Modify the static property `SceneHistoryService.LIMIT` to the desired new value.

### Changing Undo/Redo Behavior on Failure
1. Modify the `try...catch` block within the private `run` method.
2. Adjust the logic inside the `catch` block, specifically how `this.clear()` is called or if the error is rethrown.

## Contracts & pitfalls
- The `HistoryEntry` implementation must correctly handle its own state changes via `undo()` and `redo()` methods, as failure in these methods triggers a full history clear via `run`.
- The `busy` flag prevents concurrent undo/redo operations.
- The `version` signal is incremented on every successful operation (`record`, `undo`, `redo`), which the editor relies on to detect unsaved changes.
- The history is automatically truncated to `SceneHistoryService.LIMIT` (50) upon recording a new entry.

## Configuration
No configuration.
