# GraphHistory (`src/editor/shader-graph/state/graph-history.ts`)

This class manages the history stack for shader graph states, implementing undo and redo functionality while grouping rapid, successive changes into a single history step.

## Look here to
- How to configure the maximum number of states stored in `GraphHistory`?
- How to adjust the time threshold for merging rapid state changes?
- Where is the logic to check if an undo or redo operation is possible?
- How to ensure that successive calls to `push` with the same key and timing are merged correctly?

## Not here
- The definition of the state type `T` being tracked.
- The specific implementation details of the shader graph itself.

## How it works
### Pushing a new state
1. `push(before: T, key: string | null = null, now = Date.now())` is called with the state `before`.
2. It checks if a merge condition is met: `key` is not null, matches `lastKey`, and the time difference (`now - this.lastTime`) is less than `this.mergeMs`.
3. If `merge` is true, the function returns immediately, effectively skipping a new history entry.
4. If no merge occurs, `this.lastKey` and `this.lastTime` are updated.
5. `this.undone` is cleared.
6. The state `before` is added to `this.done`.
7. If `this.done` exceeds `this.limit`, the oldest state is removed via `this.done.shift()`.

### Undoing a state
1. `undo(current: T)` is called with the current state.
2. It attempts to pop a state from `this.done` into `before`.
3. If `before` is undefined (history is empty), it returns `null`.
4. Otherwise, the current state is pushed onto `this.undone`.
5. `this.lastKey` is reset to `null`, and `before` is returned.

### Redoing a state
1. `redo(current: T)` is called with the current state.
2. It attempts to pop a state from `this.undone` into `after`.
3. If `after` is undefined (no undone states), it returns `null`.
4. Otherwise, the current state is pushed onto `this.done`.
5. `this.lastKey` is reset to `null`, and `after` is returned.

## Changing it
### Adjusting history limits or merge timing
1. Modify the constructor call to `new GraphHistory<T>(limit, mergeMs)` to change `this.limit` or `this.mergeMs`.
2. Ensure that any calling code that instantiates `GraphHistory` respects the new parameters.

## Contracts & pitfalls
- The `push` method relies on `key` and `now` being accurate for correct merging behavior.
- Calling `undo` or `redo` requires providing the *current* state (`T`) as an argument to correctly update the opposite stack.
- `canUndo` and `canRedo` reflect the current state of the internal stacks; they must be checked before calling `undo` or `redo`.

## Configuration
No configuration.
