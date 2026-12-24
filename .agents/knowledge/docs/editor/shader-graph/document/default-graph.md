# defaultShaderGraph (`src/editor/shader-graph/document/default-graph.ts`)

This file provides a predefined, default structure for a ShaderGraph instance, connecting a color property node to the output surface node.

## Look here to
- define a new default shader graph configuration
- see the structure of the default color property input
- understand how the default color node connects to the output node

## Not here
- the full definition of `ShaderGraph` structure ([../model/graph-types.md](/src/editor/shader-graph/model/graph-types.md)).
- the logic for rendering or processing the graph.

## How it works
### Creating the default graph
1. `defaultShaderGraph()` is called, which constructs and returns a `ShaderGraph` object.
2. The graph contains two nodes: a 'property.color' node (ID 'color') and an 'output.surface' node (ID 'output').
3. A link (`l1`) is established from the 'out' port of the 'color' node to the 'base_color' port of the 'output' node.

## Changing it
### Modifying the default color value
1. Update the `value` array within the node object for the 'color' node in `defaultShaderGraph()`.
2. Ensure the new value conforms to the expected structure for a color property.

### Changing the default connection
1. Modify the `links` array within `defaultShaderGraph()` to change the `from` or `to` node/port references.

## Contracts & pitfalls
- The structure relies on the existence of node types 'property.color' and 'output.surface' being recognized by the system.
- The link definition assumes the 'out' port on 'color' correctly maps to the 'base_color' port on 'output'.

## Configuration
No configuration.
