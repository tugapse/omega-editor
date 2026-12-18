# SceneHistoryService (`src/editor/scene/history/scene-history.service.ts`)

This service manages the undo and redo stack for the scene's structure, tracking changes made to entities.

## Look here to
- How do I record a new scene change while respecting the history limit?
- What is the flow for performing an undo operation on the scene history?
- How can I trigger a scene state change notification by updating the version?
- Where should I clear the entire undo/redo history?

## Not here
- The specific implementation details of an individual change (undo/redo logic) are contained within the `HistoryEntry` implementation provided by the caller.
- The definition of what constitutes a scene change is external to this service.

## How it works
### Recording a new change
1. Call `record(entry: HistoryEntry)` with a new change entry.
2. The entry is appended to the `done` stack, truncated to `SceneHistoryService.LIMIT` (50).
3. The `undone` stack is reset to empty (`[]`).
4. The `version` signal is incremented.

### Performing an undo operation
1. Call `undo()`.
2. Check if `done` stack has entries and if `busy` is false.
3. Retrieve the last entry from `done`.
4. Execute the entry's `undo()` method within `run()`.
5. If successful, the entry is removed from `done` and added to `undone`.
6. The `version` signal is incremented upon successful completion.

### Performing a redo operation
1. Call `redo()`.
2. Check if `undone` stack has entries and if `busy` is false.
3. Retrieve the last entry from `undone`.
4. Execute the entry's `redo()` method within `run()`.
5. If successful, the entry is removed from `undone` and added back to `done`.
6. The `version` signal is incremented upon successful completion.

### Clearing history
1. Call `clear()`.
2. Both `done` and `undone` signals are set to empty arrays.

## Changing it
### Adjusting the maximum history size
1. Modify the `SceneHistoryService.LIMIT` static property.
2. Ensure any calling code respects this new limit if it relies on the old value.

### Modifying the undo/redo execution logic
1. Modify the `run` private method to change how `busy` state is managed or how errors are handled.
2. If changing error handling, ensure the `clear()` call inside the `catch` block aligns with expected recovery behavior.

## Contracts & pitfalls
- The `HistoryEntry` contract requires both `undo()` and `redo()` methods to be implemented, returning `void` or `Promise<void>`.
- If any action within `run()` throws an error, the entire history state is cleared via `this.clear()`.
- The `busy` flag prevents concurrent modification of the history stacks during an active undo/redo operation.
- The `version` signal is incremented on every successful `record`, `undo`, or `redo` to signal unsaved changes.

## Configuration
No configuration.
