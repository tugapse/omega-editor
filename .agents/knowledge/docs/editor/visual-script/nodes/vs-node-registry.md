# VsNodeRegistry (`src/editor/visual-script/nodes/vs-node-registry.ts`)

This file maintains the complete catalog and lookup mechanisms for all built-in Visual Scripting node definitions and categories.

## Look here to
- How do I get a list of all available Visual Script node definitions?
- Where can I find all nodes belonging to a specific category, like 'flow' or 'entity'?
- How do I retrieve the definition for a node type given a specific `VsNode` instance and its `VisualScriptGraph`?
- What is the defined order of node categories in the visual editor palette?

## Not here
- The definition structure for a node itself: defined in [editor/visual-script/nodes/vs-node-definition.md](/editor/visual-script/nodes/vs-node-definition.md).
- The core graph structure: defined in [editor/visual-script/model/vs-types.md](/editor/visual-script/model/vs-types.md).
- The specific implementations of individual node types (e.g., 'math' or 'audio'): imported from various node files.

## How it works
### Initializing Node Definitions
1. The file imports specific node collections (e.g., `EVENT_NODES`, `MATH_NODES`) from their respective module files.
2. It constructs the `ALL` array by concatenating all imported node collections.
3. It creates the `BY_TYPE` Map by iterating over `ALL`, mapping each node definition's `type` to the definition object.

### Retrieving a Node Definition by Type
1. The `VsNodeRegistry.get(type)` method uses the `BY_TYPE` Map to directly look up and return the `VsNodeDef` associated with the provided `type` string.

### Retrieving a Node Definition from an Instance
1. The `VsNodeRegistry.forNode(node, graph)` method first retrieves the definition using `BY_TYPE.get(node.type)`.
2. If the retrieved definition has a `specialize` function, it executes `def.specialize(node, graph)` to get a specialized definition; otherwise, it returns the base definition.

### Filtering Nodes by Category
1. The `VsNodeRegistry.inCategory(category)` method filters the entire `ALL` array, returning only those `VsNodeDef` objects whose `category` matches the input `category`.

## Changing it
### Adding a New Node Type
1. Create the new node definition file (e.g., `new-nodes.ts`) and export the node definitions.
2. Import the new node collection into `vs-node-registry.ts`.
3. Append the new collection to the `ALL` array definition.
4. Ensure the new node type is correctly placed in the `VS_NODE_CATEGORIES` array if it needs a specific palette order.

## Contracts & pitfalls
- The `VsNodeRegistry.forNode` relies on the `specialize` function existing on the definition if specialized behavior is required; if missing, it returns the base definition.
- The `VS_NODE_CATEGORIES` array dictates the visual order in the editor palette and must be maintained consistently with the node definitions.
- The `BY_TYPE` Map is built once upon module load; changes to node definitions require a module reload to update the registry.

## Configuration
No configuration.
