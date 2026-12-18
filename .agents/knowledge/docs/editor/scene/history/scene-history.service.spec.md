# SceneHistoryServiceSpec (`src/editor/scene/history/scene-history.service.spec.ts`)

This file contains unit tests for the `SceneHistoryService`, verifying its core logic for undo, redo, and history state management.

## Look here to
- verify the sequence of undo and redo operations in `SceneHistoryService`
- test how recording a new action affects the redo history in `SceneHistoryService`
- confirm that `SceneHistoryService` clears its state upon an error during undo
- check the initial state and behavior of `SceneHistoryService`

## Not here
- The implementation details of `SceneHistoryService` itself (see `editor/scene/history/scene-history.service.ts`).
- The definition of the action objects passed to `h.record()`.

## How it works
### Testing undo/redo sequence
1. Instantiate `SceneHistoryService`.
2. Record actions using `h.record()` providing `undo` and `redo` functions.
3. Call `h.undo()` sequentially.
4. Call `h.redo()` sequentially.
5. Assert the resulting log matches the expected sequence, and `h.canUndo()`/`h.canRedo()` reflect the final state.

### Testing history drop on new action
1. Instantiate `SceneHistoryService`.
2. Record an initial action.
3. Call `h.undo()`.
4. Record a new action using `h.record()`.
5. Assert `h.canRedo()` is false.

### Testing state clear on failure
1. Instantiate `SceneHistoryService`.
2. Record an initial action.
3. Record a subsequent action whose `undo` function throws an error.
4. Call `h.undo()` and assert it is rejected.
5. Assert `h.canUndo()` is false.

## Changing it
### Modifying test assertions for undo/redo
1. Update the expected log array in the `it('undoes and redoes in order', ...)` block.
2. Adjust the expected boolean values for `h.canUndo()` and `h.canRedo()` in the same test case.

## Contracts & pitfalls
- The tests rely on the `SceneHistoryService` correctly managing the internal log state based on calls to `undo()` and `redo()`.
- The test `it('clears itself when a step fails', ...)` assumes that an error thrown within an action's `undo` function immediately invalidates all history.

## Configuration
No configuration.
