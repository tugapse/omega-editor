# Node Layout Geometry (`editor/shader-graph/canvas/node-layout.ts`)

This file calculates the precise geometric positions and bounding boxes for nodes, ports, and groups within a ShaderGraph canvas, allowing link drawing without runtime DOM measurement.

## Look here to
- determine the exact canvas coordinates for a specific node port (`portPosition`)
- calculate the total height required for a node based on its inputs, outputs, and preview status (`nodeHeight`)
- find the overall bounding box encompassing all nodes in a graph (`graphBounds`)
- calculate the SVG path string required to draw a connection between two points (`linkPath`)
- determine the bounding box for a collection of nodes within a `GraphGroup` (`groupBox`)

## Not here
- The definition of node modes or how they are determined (`visibleInputs` relies on `settingOf` from `../compiler/graph-compiler`).
- The specific structure or content of a `GraphNode` or `GraphGroup` (`../model/graph-types`).
- The logic for determining if a node is a preview node or if it is collapsed (`../nodes/preview-node`).

## How it works
### Calculating Node Height
1. `nodeHeight(node)` is called, which first retrieves the node's definition via `NodeRegistry.forNode(node)`.
2. It determines the number of rows needed by taking the maximum of visible inputs, outputs, or 1.
3. It calculates the picture size component if the node is a preview node and not collapsed.
4. The final height is calculated as `HEADER_HEIGHT + rows * ROW_HEIGHT + NODE_PADDING + picture`.

### Determining Port Position
1. `portPosition(graph, ref, side)` finds the specific `node` using `ref.node`.
2. It retrieves the node's definition using `NodeRegistry.forNode(node)`.
3. It filters ports to get the relevant list (`visibleInputs` for 'in', `def.outputs` for 'out').
4. It finds the port's index within that list.
5. It returns the calculated `{ x, y }` based on the node's position, header height, and port index.

### Calculating Graph Bounds
1. `graphBounds(graph)` iterates over all nodes in `graph.nodes`.
2. It collects all minimum and maximum X and Y coordinates derived from node positions and their calculated heights.
3. It returns the bounding box defined by the overall minimum X/Y and the maximum extent of the nodes.

### Calculating Group Bounds
1. `groupBox(graph, group)` identifies all nodes belonging to the group using a `Set` of node IDs.
2. It maps these nodes to their individual `nodeBox`es.
3. If nodes exist, it calculates the bounding box by finding the minimum X/Y and maximum X/Y of the nodes, adjusted by `GROUP_PADDING` and `GROUP_HEADER`.

## Changing it
### Adjusting Node Sizing Constants
1. Modify `NODE_WIDTH`, `HEADER_HEIGHT`, or `ROW_HEIGHT` to change the default dimensions of nodes.
2. If changing these constants, verify that `nodeHeight` and `portPosition` correctly reflect the new geometry.
3. Update `GROUP_PADDING` or `GROUP_HEADER` if the group framing needs to scale relative to node size.

### Modifying Link Drawing Curve
1. Change the `linkPath` function to alter the Bezier curve calculation.
2. Adjust the `bend` calculation logic to change how aggressively the curve bends based on the distance between points `a` and `b`.

## Contracts & pitfalls
- `portPosition` relies on `NodeRegistry.forNode(node)` successfully finding a definition; if the node is unregistered, it returns `null`.
- `nodeHeight` assumes that if `NodeRegistry.forNode(node)` fails, the height defaults to 1 row, which might be too small for complex nodes.
- `groupBox` returns `null` if no nodes in the graph belong to the group.
- `boxesTouch` uses inclusive boundary checks (`<` vs `<=`), which defines how overlapping is detected.

## Configuration
No configuration.
