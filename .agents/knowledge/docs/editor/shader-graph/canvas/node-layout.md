# Node Layout Geometry (`src/editor/shader-graph/canvas/node-layout.ts`)

This file calculates the geometric layout, dimensions, and port positions for nodes and groups within a ShaderGraph, accounting for specific node types like Preview nodes and Reroute nodes.

## Look here to
- determine the width of a specific node, considering if it is a Reroute node.
- calculate the precise pixel coordinates for a port dot on a node, given a `PortRef`.
- find the bounding box (`Box`) that encompasses all nodes within a `GraphGroup`.
- calculate the total bounding box for the entire `ShaderGraph` instance.
- understand how the height of a node is determined based on its inputs, outputs, and preview status.

## Not here
- The definition of node types or their properties: found in `../nodes/node-definition`.
- The logic determining if a node is a Reroute node: found in `../nodes/reroute-node`.
- The logic for collapsing a Preview node: found in `../nodes/preview-node`.
- The core geometry functions like `nodeBoxOf` or `graphBoundsOf`: found in `../../node-graph/canvas/geometry`.

## How it works
### Calculating Node Height
1. Determine the number of visible inputs and outputs for the node using `visibleInputs`.
2. Calculate the required number of rows: `Math.max(visibleInputs.length, def.outputs.length, 1)`.
3. Determine the picture size contribution: `PREVIEW_SIZE + NODE_PADDING` if the node is a Preview node and is not collapsed, otherwise 0.
4. The final height is calculated as: `HEADER_HEIGHT + rows * ROW_HEIGHT + NODE_PADDING + picture`.

### Calculating Port Position
1. Find the specific `node` instance in the `graph.nodes` array using `ref.node`.
2. Retrieve the node's definition (`def`) using `NodeRegistry.forNode(node)`.
3. Determine the relevant ports (inputs or outputs) using `visibleInputs` or `def.outputs` based on the `side` ('in' or 'out').
4. Find the index of the target port (`ref.port`) within the determined ports array.
5. Calculate the position: `x` is based on the node's position and whether it is an output; `y` is based on the node's position, header height, and the port's index multiplied by `ROW_HEIGHT`.

### Calculating Graph Bounds
1. Call `graphBoundsOf(graph, nodeHeight, nodeWidth)` to get the overall bounding box for the graph.

## Changing it
### Adjusting Reroute Node Dimensions
1. Modify the `REROUTE` constant object to change `width` or `height`.
2. If changing dimensions, verify that `nodeWidth` and `nodeHeight` correctly use the new values when calculating geometry.

### Modifying Preview Node Sizing
1. Change the `PREVIEW_SIZE` constant to alter the visual size of the preview image.
2. Ensure that `nodeHeight` correctly incorporates this change when the node is not collapsed.

## Contracts & pitfalls
- `visibleInputs` relies on the `mode` setting being correctly present and accessible via `settingOf(node, def, 'mode')` for the node's definition.
- `nodeHeight` assumes that if `NodeRegistry.forNode(node)` returns null, the height should default to a minimum of 1 row.
- `portPosition` returns `null` if the node or its definition cannot be found, or if the requested port ID does not exist on the node for the given side.
- The geometry functions (`nodeBoxOf`, `graphBoundsOf`, etc.) are external dependencies that must correctly interpret the dimensions returned by `nodeWidth` and `nodeHeight`.

## Configuration
No configuration.
