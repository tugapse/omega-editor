# VisualScriptState (`src/editor/visual-script/state/visual-script.state.ts`)

This class manages the entire runtime state of a single Visual Script editing session, including the graph structure, user selection, undo/redo history, and the derived output of the script compilation.

## Look here to
- Determine the current compiled output (`result`) based on the graph and fallback class name.
- Find methods to programmatically add, move, or remove nodes and variables within the graph.
- Understand the flow for applying changes to the graph while maintaining history and tracking modifications (`dirty`).
- See how the visual representation (`nodes`, `links`, `groups`) is derived from the underlying `VisualScriptGraph`.
- Implement undo/redo functionality for the script state.

## Not here
- The definition of a node or port type: found in `../model/vs-types`.
- The logic for compiling the script: handled by `../compiler/vs-compiler`.
- The visual rendering components: `CanvasGroupView`, `CanvasLinkView`, and `GraphCanvasHost` are used but defined elsewhere.
- The definition of node categories and registry: found in `../nodes/vs-node-registry`.

## How it works
### Initializing State
1. The `VisualScriptState` is instantiated, initializing `graph`, `selection`, and `dirty` signals to default empty/initial states.
2. The `result` computed property immediately calls `compileVisualScript` using the current `graph()` and `fallbackClassName()`.

### Loading State
1. The `load(graph, fallbackClassName)` method is the entry point for setting up a new session.
2. It initializes a new `GraphHistory`, sets the `fallbackClassName`, sets the `graph` signal, clears selection, and increments the `version`.

### Applying Graph Mutations
1. Any modification (e.g., `addNode`, `connect`, `moveNodes`) calls `this.apply(next, key)`.
2. `apply` first pushes the current state to `this.history` using `this.history.push(this.graph(), key)`.
3. It then sets the new graph state via `this.graph.set(next)`, sets `dirty` to true, and increments `version`.

### Calculating Visual Elements
1. The `nodes` computed property iterates over `graph.nodes`, uses `VsNodeRegistry.forNode` to get definitions, and calculates port details by checking `linkedIn` and `linkedOut` maps derived from `graph.links`.
2. The `links` computed property iterates over `graph.links`, determines the correct port type using `this.result().portTypes`, and calculates the path using `linkPath`.
3. The `groups` computed property iterates over `graph.groups` and checks if all nodes within the group are present in the current `selection`.

### Executing Undo/Redo
1. `undo()` calls `this.history.undo(this.graph())` to get the previous state (`before`).
2. If `before` exists, `this.graph.set(before)` is called, `dirty` is set to true, and `dropMissingSelection()` is called to ensure selection validity.

## Changing it
### Modifying Node Placement/Selection
1. To change how nodes are moved, modify the logic within `moveNodes` which calls `moveVsNodes`.
2. If node selection behavior needs adjustment, modify `select()` or `selectMany()` to alter how `this.selection` signal is updated.

### Changing Link Rendering
1. To alter how links are drawn, modify the `links` computed property, specifically how `linkPath(a, b)` is called or how the `type` is determined from `this.result().portTypes`.
2. If link color logic needs updating, modify `portColor(ref: PortRef)` which relies on `this.result().portTypes`.

### Implementing a New Graph Operation
1. Define the necessary graph transformation function (e.g., `newOperation(graph)`).
2. Implement a wrapper method that calls `this.apply(newOperation(this.graph()), 'new_op')` to integrate it into the state management flow.

## Contracts & pitfalls
- The `graph` signal must always contain a valid `VisualScriptGraph` object structure for all computed properties to function correctly.
- Changes made via `apply()` are the only way to transition state and correctly update `dirty` and `version`. Direct mutation of `this.graph()` is forbidden.
- The `selection` set must only contain IDs present in `this.graph().nodes` after any graph modification, otherwise `dropMissingSelection()` will correct it.
- The `result` computed property relies on `compileVisualScript` returning a structure containing `portTypes` for link rendering to work.

## Configuration
No configuration.
