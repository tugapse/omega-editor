# NodeRegistry (`src/editor/shader-graph/nodes/node-registry.ts`)

This file manages the collection and retrieval of all available nodes within the shader graph editor, distinguishing between built-in nodes and user-defined project nodes.

## Look here to
- How do I get a list of all nodes, including custom ones, sorted by label?
- Where do I register or update the set of custom nodes defined in a project?
- How can I find a specific node definition by its type string?
- How is a node definition specialized based on an instance of `GraphNode`?
- What is the definitive order of node categories used in the editor palette?

## Not here
- The definition of a node type itself: found in [editor/shader-graph/nodes/node-definition.md](/editor/shader-graph/nodes/node-definition.md).
- The structure of a node instance: defined in [../model/graph-types.md](/../model/graph-types.md).
- The specific node definitions for categories like input or math: found in respective files (e.g., [./input-nodes.md](/./input-nodes.md)).

## How it works
### Retrieving all nodes
1. `NodeRegistry.all()` is called.
2. It checks the `USER` signal for custom nodes.
3. If custom nodes exist, it combines the built-in `ALL` nodes with the custom nodes, sorts the combined list by node label, and returns the result.
4. If no custom nodes exist, it returns only the built-in `ALL` nodes.

### Getting a node by type
1. `NodeRegistry.get(type)` is called.
2. It first attempts to retrieve the definition from the static `BY_TYPE` map (built-in nodes).
3. If not found, it attempts to retrieve the definition from the current state of the `USER` signal (project nodes).

### Specializing a node definition
1. `NodeRegistry.forNode(node)` is called with a `GraphNode` instance.
2. It first calls `NodeRegistry.get(node.type)` to find the base definition.
3. If the base definition has a `specialize` function, it executes `def.specialize(node)` to get the specialized definition; otherwise, it returns the base definition.

### Setting user nodes
1. `NodeRegistry.setUserNodes(defs)` is called to completely replace the project's node definitions.
2. The provided array of `NodeDef` is converted into a `Map` keyed by node type and stored in the `USER` signal.

## Changing it
### Adding a new built-in node type
1. Define the new node in its respective category file (e.g., `math-nodes.ts`).
2. Add the new node definition to the `ALL` array in `node-registry.ts`.
3. Ensure the corresponding category array (e.g., `MATH_NODES`) is imported and included in the `ALL` spread.

### Implementing node specialization logic
1. Modify the `NodeDef` for a specific type to include a `specialize` function.
2. Ensure the logic within `specialize` correctly accesses properties from the input `GraphNode` instance.
3. No other files need modification unless the specialization logic requires new data structures.

## Contracts & pitfalls
- The `USER` signal holds the current state of project nodes; changes to this state must be done via `setUserNodes`, `putUserNode`, or `removeUserNode` to trigger graph recompilation.
- `NodeRegistry.all()` returns a sorted list only if custom nodes are present; otherwise, the built-in list order is used.
- `NodeRegistry.get(type)` prioritizes built-in nodes (`BY_TYPE`) over user nodes (`USER()`).
- The `specialize` function must handle cases where the input `GraphNode` might be incomplete or unexpected, as it is called directly on the node instance.

## Configuration
No configuration.
