# NodeRegistry (`src/editor/shader-graph/nodes/node-registry.ts`)

This file manages the central registry of all available nodes for the shader graph editor, combining built-in nodes with user-defined project nodes.

## Look here to
- How to retrieve the complete list of all known nodes, including user-defined ones?
- Where do I register or update the set of custom nodes for the current project?
- How do I find a specific node definition by its type string?
- How is a node definition specialized based on an instance of `GraphNode`?
- What is the predefined order of node categories?

## Not here
- The definition of a node type: found in `editor/shader-graph/nodes/node-definition.ts` (NodeDef).
- The structure of a graph node instance: found in `../model/graph-types.ts` (GraphNode).
- The specific list of built-in nodes: these are imported from various specific node files (e.g., `editor/shader-graph/nodes/input-nodes.ts`).

## How it works
### Retrieving All Nodes
1. `NodeRegistry.all()` is called.
2. It checks the `USER` signal for custom nodes.
3. If `USER` contains nodes, it returns an array combining all built-in nodes (`ALL`) and the user nodes, sorted by label.
4. If `USER` is empty, it returns only the built-in nodes (`ALL`).

### Getting a Node by Type
1. `NodeRegistry.get(type)` is called.
2. It first attempts to retrieve the definition from the static `BY_TYPE` map (built-in nodes).
3. If not found, it attempts to retrieve the definition from the current state of the `USER` signal (project nodes).

### Specializing a Node Definition
1. `NodeRegistry.forNode(node)` is called with a `GraphNode` instance.
2. It first retrieves the base definition using `NodeRegistry.get(node.type)`.
3. If the retrieved definition has a `specialize` function, that function is executed with the `node` instance to return a specialized definition; otherwise, the base definition is returned.

### Registering User Nodes
1. `NodeRegistry.setUserNodes(defs)` replaces the entire set of user nodes by updating the `USER` signal with a new `Map` derived from the provided `defs`.
2. `NodeRegistry.putUserNode(def)` adds or overwrites a single user node definition by updating the `USER` signal map.
3. `NodeRegistry.removeUserNode(type)` deletes a specific node type from the `USER` signal map.

## Changing it
### Adding a new built-in node type
1. Create the new node definition file (e.g., `new-nodes.ts`).
2. Export the node definitions from this new file.
3. Update the `ALL` constant by adding the new import and spreading the new node definitions into the array concatenation.
4. Update `BY_TYPE` initialization logic if necessary to include the new types.

### Implementing a custom node type for a project
1. Define the new node definition (`NodeDef`) in the project's custom node source.
2. Call `NodeRegistry.putUserNode(newDef)` at the appropriate initialization point in the application lifecycle.

## Contracts & pitfalls
- The `USER` signal must be updated atomically when modifying user nodes to prevent race conditions during graph compilation.
- `NodeRegistry.all()` relies on the sorting logic (`localeCompare`) for consistent ordering when user nodes are present.
- `NodeRegistry.forNode` assumes that if a node type exists in `BY_TYPE`, it is the base definition, and specialization is only applied if `def.specialize` is present.

## Configuration
No configuration.
