# defaultVisualScript (`src/editor/visual-script/document/default-visual-script.ts`)

This file provides a factory function to generate the default structure of a Visual Script Graph, typically used when initializing a new script.

## Look here to
- create a new Visual Script Graph with default event nodes
- set a specific className when initializing a new visual script
- see the initial structure of nodes and links in a new graph

## Not here
- Logic for executing the nodes within the graph
- Definitions for the `VisualScriptGraph` structure itself (see `../model/vs-types`)

## How it works
### Creating the default graph
1. Call `defaultVisualScript(className?)`.
2. If `className` is provided, it is included in the returned graph object.
3. The function returns a `VisualScriptGraph` object initialized with an empty `description`, empty `variables`, and two predefined nodes: one of type `event.start` (ID 'n1') and one of type `event.update` (ID 'n2').

## Changing it
### Adding a new default node type
1. Modify the array within `defaultVisualScript` to include a new node object definition.
2. Ensure the new node type is recognized by the system consuming this graph structure.

## Contracts & pitfalls
- The returned graph structure must conform to the `VisualScriptGraph` type defined in `../model/vs-types`.
- The initial nodes ('n1' and 'n2') are hardcoded and represent the starting points for execution flow.

## Configuration
No configuration.
