# GraphHistory (`src/editor/node-graph/model/graph-history.ts`)

This class manages the history stack for an editable graph, supporting undo and redo operations by storing full state snapshots, with logic to merge rapid, sequential state changes.

## Look here to
- How to implement state merging for rapid user interactions like dragging or sliding?
- Where is the state history stored and how many snapshots are kept?
- How to trigger an undo or redo operation on the graph state?
- What controls the time window for merging sequential changes?

## Not here
- The definition of the graph state type `T` itself.
- The logic for applying a state change to the graph structure.

## How it works
### Pushing a new state snapshot
1. `push(before: T, key: string | null = null, now = Date.now())` is called with the state `before`.
2. It checks if a merge should occur: `key` must not be null, must match `this.lastKey`, and the time difference (`now - this.lastTime`) must be less than `this.mergeMs`.
3. If `merge` is true, the function returns immediately, effectively discarding the snapshot.
4. If no merge, `this.lastKey` and `this.lastTime` are updated.
5. `this.undone` is cleared.
6. The state `before` is pushed onto `this.done`.
7. If `this.done` exceeds `this.limit`, the oldest state is removed via `this.done.shift()`.

### Undoing the current state
1. `undo(current: T)` is called with the current state.
2. The last state from `this.done` is popped into `before`. If none exists, `null` is returned.
3. The `current` state is pushed onto `this.undone`.
4. `this.lastKey` is reset to `null`.
5. `before` is returned as the state to revert to.

### Redoing the current state
1. `redo(current: T)` is called with the current state.
2. The last state from `this.undone` is popped into `after`. If none exists, `null` is returned.
3. The `current` state is pushed onto `this.done`.
4. `this.lastKey` is reset to `null`.
5. `after` is returned as the state to advance to.

## Changing it
### Adjusting the history limit
1. Modify the `limit` parameter in the `GraphHistory` constructor.
2. Ensure any calling code respects the new maximum size if it relies on the history being bounded.

### Changing the merge sensitivity
1. Modify the `mergeMs` parameter in the `GraphHistory` constructor.
2. Test how this affects rapid input sequences to verify the merge behavior aligns with user expectation.

## Contracts & pitfalls
- The `push` method relies on the caller providing a meaningful `key` for state merging to function correctly.
- If `push` is called without a key, it always records a new, distinct state, even if called rapidly.
- `undo` and `redo` both require the caller to provide the *current* state (`T`) to correctly update the opposite stack.
- The class assumes that storing the entire state `T` is feasible ("graphs are small").

## Configuration
No configuration.
