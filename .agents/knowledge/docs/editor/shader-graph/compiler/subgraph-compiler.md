# Subgraph Compiler (`src/editor/shader-graph/compiler/subgraph-compiler.ts`)

This file manages the compilation and inlining of subgraphs, allowing a subgraph to function as a single node within a larger shader graph.

## Look here to
- How to determine the required inputs and outputs of a subgraph node.
- How to check if a subgraph requires scene data or is pixel-only.
- How to inline a subgraph's GLSL code into a parent graph's emission context.
- What the specific node types for subgraph inputs and outputs are.

## Not here
- The definition of a `ShaderGraph` or `GraphNode` structure ([../model/graph-types.md](/src/editor/shader-graph/model/graph-types.md)).
- The logic for compiling a standalone shader graph ([./graph-compiler.ts](/src/editor/shader-graph/compiler/graph-compiler.ts)).
- The definition of node types or their properties ([../nodes/node-definition.md](/src/editor/shader-graph/nodes/node-definition.md)).

## How it works
### Inlining a Subgraph
1. Check if the subgraph `type` is already in the `inlining` set to prevent infinite recursion (cycle detection).
2. Determine the subgraph's inputs and outputs using `subgraphEnds(graph)`.
3. Map inputs to the context provided by the outer graph using `outer.input(n.id)` for each input `n`.
4. Filter the graph's links to exclude those pointing to 'default' unless the input is explicitly given the `SUBGRAPH_DEFAULT` value.
5. Calculate the execution order using `orderFrom(rooted(used, outputs), ROOT)`.
6. Initialize the `EmitEnv` by wrapping the outer context's emission functions (`temp`, `line`, etc.).
7. Iterate through the nodes in the determined `order`:
    - If the node is a `SUBGRAPH_OUTPUT`, call `emitNode` and capture its output expression into `results[node.id]`.
    - If the node is not a `SUBGRAPH_INPUT`, call `emitNode` directly.
    - If the node is a `SUBGRAPH_INPUT`, call `emitNode`, using the provided input value (`given.get(node.id)!`) or the node's `def.emit` if the input is `SUBGRAPH_DEFAULT`.
8. Remove the `type` from the `inlining` set in the `finally` block.
9. If any problems were recorded, report them via `outer.problem`.

### Compiling a Subgraph Preview
1. Get the subgraph's outputs using `subgraphEnds(graph)`.
2. If there are no outputs, compile a preview graph using `previewOf(graph, null, lookup)` and report a `subgraph_no_outputs` problem.
3. If outputs exist, map over each output node `n` to compile a preview graph using `previewOf(graph, n, lookup)`.
4. Aggregate all problems from these individual compilations, filtering duplicates based on node ID, code, and arguments.
5. Return the compiled result from the first successful preview compilation and the aggregated list of problems.

## Changing it
### Modifying Subgraph Input Defaults
1. Update the logic within `subgraphPorts(graph)` to change how `SUBGRAPH_DEFAULT` is determined or used for inputs.
2. Ensure that any downstream logic relying on the structure returned by `subgraphPorts` is updated to handle the new default state.

### Altering Subgraph Dependency Tracking
1. Modify the recursive traversal logic inside `subgraphNeeds` to change how `readsScene`, `litOnly`, or `pixelOnly` flags are aggregated from nested subgraphs.
2. Update the `seen` set management if the traversal logic needs to change how it tracks visited subgraph types.

## Contracts & pitfalls
- The `inlining` set must correctly track the `type` to prevent infinite recursion (`subgraph_in_itself`).
- The `ROOT` constant (`\u0000subgraph-root`) is used as a special link target to establish the correct execution order for outputs.
- The `subgraphPorts` function assumes that if an input has a default value, it is correctly represented in the `links` map via the `${n.id}:default` key.
- `compileSubgraph` relies on `previewOf` correctly constructing the preview graph, which determines if the output is 'lit' or 'unlit' based on `subgraphNeeds`.

## Configuration
No configuration.
