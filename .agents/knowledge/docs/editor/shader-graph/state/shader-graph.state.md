# ShaderGraphState (`src/editor/shader-graph/state/shader-graph.state.ts`)

This class manages the entire state of a single shader graph instance, including its structure, user selections, compilation results, and history for undo/redo operations.

## Look here to
- How to trigger a graph update for compilation (`result` computed property).
- Where to implement logic for adding a new node to the graph.
- How to implement undo/redo functionality for the graph state.
- How to manage the clipboard contents for copy/paste operations.
- How to apply a structural change (like connecting ports) while maintaining history.

## Not here
- The definition of a `ShaderGraph` or `NodeValue` structure ([../model/graph-types.md]).
- The logic for compiling the graph or subgraph ([../compiler/graph-compiler.md], [../compiler/subgraph-compiler.md]).
- The specific data structures for graph edits like `GraphClip` ([../model/graph-edits.md]).

## How it works
### Loading a graph
1. `load(graph: ShaderGraph)` is called to initialize the state.
2. It resets the `GraphHistory` instance.
3. `this.graph.set(graph)` sets the initial graph structure.
4. `this.selection.set(new Set())` clears any existing selection.
5. `this.dirty.set(false)` marks the graph as clean.
6. `this.version.update((v) => v + 1)` increments the version counter.

### Applying a structural change
1. A modifying function (e.g., `addNode`, `connect`, `setValue`) is called, which returns a new `ShaderGraph` state (`next`).
2. `this.apply(next, key)` is called.
3. `this.history.push(this.graph(), key)` saves the current state before the change.
4. `this.graph.set(next)` updates the graph state.
5. `this.dirty.set(true)` flags the graph as modified.
6. `this.version.update((v) => v + 1)` increments the version counter.

### Compiling the result
1. The `result` computed property automatically recalculates when `this.graph()` or `this.subgraphType()` changes.
2. If `this.subgraphType()` is truthy, `compileSubgraph(this.graph())` is executed.
3. Otherwise, `compileShaderGraph(this.graph())` is executed.

### Undo operation
1. `undo()` calls `this.history.undo(this.graph())` to get the previous state (`before`).
2. If `before` exists, `this.graph.set(before)` updates the graph.
3. `this.dirty.set(true)` flags the state as modified by undoing.
4. `this.dropMissingSelection()` ensures the selection remains valid against the new graph nodes.

## Changing it
### Implementing a new graph modification action
1. Implement the core logic in a function (e.g., `addNode` uses `addNode` from `../model/graph-edits`).
2. Ensure the function returns a new `ShaderGraph` object (`next`).
3. Call `this.apply(next, key)` to wrap the change in history tracking.
4. Update the selection if the action results in a new node/element being created.

### Modifying how compilation is triggered
1. Change the logic within the `result` computed property.
2. If the compilation logic depends on external state, ensure that state is accessible or passed into the `ShaderGraphState` constructor/methods.

## Contracts & pitfalls
- Changes to `this.graph()` must always be wrapped in `this.apply()` to maintain undo/redo functionality.
- `connect()` relies on `this.result().portTypes` to validate connections; if the compilation result changes, connection validation might change unexpectedly.
- `undo()` and `redo()` modify `this.dirty` to `true`, meaning the graph is considered unsaved after history navigation.
- `dropMissingSelection()` is crucial after undo/redo to prevent crashes if nodes were deleted in the history step.

## Configuration
No configuration.
