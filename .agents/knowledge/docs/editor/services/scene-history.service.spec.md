# SceneHistoryServiceSpec (`editor/services/scene-history.service.spec.ts`)

This file contains unit tests defining the expected behavior and contracts for the `SceneHistoryService` class.

## Look here to
- verify the sequence of undo/redo operations in `SceneHistoryService`
- check if `SceneHistoryService` correctly disables redo when a new action is recorded after an undo
- confirm that `SceneHistoryService` clears its history upon an undo operation failure

## Not here
- The implementation details of `SceneHistoryService` itself (see [editor/services/scene-history.service.md](/editor/services/scene-history.service.md)).

## How it works
### Testing undo/redo sequence
1. Instantiate `SceneHistoryService`.
2. Call `h.record()` twice to log two distinct steps ('a' and 'b').
3. Call `h.undo()` twice.
4. Call `h.redo()` once.
5. Assert that the logged actions match the expected sequence: `['undo b', 'undo a', 'redo a']`.
6. Assert that `h.canUndo()` and `h.canRedo()` are true after the sequence.

### Testing history truncation on new action
1. Instantiate `SceneHistoryService`.
2. Call `h.record()` for step 'a'.
3. Call `h.undo()` once.
4. Call `h.record()` for step 'b'.
5. Assert that `h.canRedo()` is false.

### Testing history clearing on failure
1. Instantiate `SceneHistoryService`.
2. Call `h.record()` for step 'a'.
3. Call `h.record()` for step 'b', where the undo function throws an error.
4. Await `h.undo()` and assert it is rejected.
5. Assert that `h.canUndo()` is false.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The `SceneHistoryService` relies on the provided `undo` and `redo` functions within the recorded step objects to execute state changes.
- If an undo operation throws an error, the service must reset its history state (`canUndo()` becomes false).

## Configuration
No configuration.
