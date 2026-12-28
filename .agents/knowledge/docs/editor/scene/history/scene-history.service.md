# SceneHistoryService (`src/editor/scene/history/scene-history.service.ts`)

This service manages the undo/redo stack for the scene, tracking changes made to the scene structure or entities.

## Look here to
- How do I record a new change in the scene history?
- How can I chain a new change onto the last recorded step?
- What is the process for performing an undo or redo operation?
- Where can I check if undo or redo is currently possible?
- How do I ensure other parts of the application are notified before an undo/redo step starts?

## Not here
- The specific logic for how entities are modified or how terrain strokes are recorded is delegated to `HistoryEntry` implementations (e.g., `EntityEditsService` or `TerrainStrokesService`).
- The definition of what constitutes a change is encapsulated within the `HistoryEntry` interface.

## How it works
### Recording a New Change
1. Call `record(entry: HistoryEntry)` with the desired change entry.
2. The service updates the `done` stack by appending the new entry, truncating the stack to `SceneHistoryService.LIMIT` (50).
3. The `undone` stack is explicitly cleared, as a new action invalidates future redos.
4. The `version` signal is incremented.

### Extending the Last Change
1. Call `extendLast(more: HistoryEntry)` when a new change logically follows the previous one.
2. If `last` exists, a composite `HistoryEntry` is created, where its `undo` executes `more.undo()` then `last.undo()`, and its `redo` executes `last.redo()` then `more.redo()`.
3. The `done` stack is updated by replacing the last entry with this new composite entry.
4. The `version` signal is incremented.

### Performing Undo
1. Check if `this.waiting` is false. If true, return `null`.
2. Execute all registered `settle` callbacks via `this.settlers.forEach((settle) => settle())`.
3. Retrieve the last entry from `done`. If none, return `null`.
4. Call `run(entry, () => entry.undo(), ...)`:
    a. Set `this.busy = true`.
    b. Execute `entry.undo()`.
    c. If successful, execute the `after` callback, which moves the entry from `done` to `undone`.
    d. Increment `version`.
    e. Set `this.busy = false`.
5. If `entry.undo()` throws, `this.clear()` is called, and the error is rethrown.

### Performing Redo
1. Check if `this.waiting` is false. If true, return `null`.
2. Execute all registered `settle` callbacks via `this.settlers.forEach((settle) => settle())`.
3. Retrieve the last entry from `undone`. If none, return `null`.
4. Call `run(entry, () => entry.redo(), ...)`:
    a. Set `this.busy = true`.
    b. Execute `entry.redo()`.
    c. If successful, execute the `after` callback, which moves the entry from `undone` to `done`.
    d. Increment `version`.
    e. Set `this.busy = false`.
5. If `entry.redo()` throws, `this.clear()` is called, and the error is rethrown.

## Changing it
### Limiting History Size
1. Modify the `SceneHistoryService.LIMIT` static property to the desired maximum number of entries.

### Modifying Busy State Checks
1. To change when undo/redo is blocked, modify the logic within `waitWhile(busy: () => boolean)` or the `waiting` getter to incorporate new conditions.

### Customizing Pre-Step Hooks
1. To change what happens before an undo/redo starts, modify the logic within `beforeStep(settle: () => void)` to alter how `settle` functions are registered or unregistered.

## Contracts & pitfalls
- The `undo()` and `redo()` methods rely on the `HistoryEntry` implementations correctly executing their respective operations and returning/throwing appropriately.
- If an operation fails during `run()`, the entire history is cleared via `this.clear()`, which is a destructive fallback.
- The `waiting` getter combines `this.busy` with checks against all functions registered in `this.waits`, meaning any active wait function will block history operations.
- `extendLast` requires careful construction of the composite `HistoryEntry` to ensure both `undo` and `redo` chains are correctly sequenced.

## Configuration
No configuration.
