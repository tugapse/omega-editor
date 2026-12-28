# Node Layout Geometry (`src/editor/shader-graph/canvas/node-layout.ts`)

This file calculates the geometric positions and bounding boxes for nodes, ports, and groups within a ShaderGraph canvas, accounting for node visibility and preview rendering.

## Look here to
- determine the correct height for a `GraphNode` based on its inputs, outputs, and preview state
- find the exact canvas coordinates for a specific `PortRef` on a node
- calculate the overall bounding box for the entire `ShaderGraph`
- determine which nodes fall inside a given bounding box (`Box`)
- understand how the height calculation differs for a `PreviewNode`
- see how input visibility is filtered based on node settings (e.g., 'mode')

## Not here
- The definition of `GraphNode`, `ShaderGraph`, or `PortRef` structures ([../model/graph-types.md]).
- The logic for determining if a node is a preview node or if it is collapsed ([../nodes/preview-node.md]).
- The core geometry primitives like `Box` or `linkPath` ([../../node-graph/canvas/geometry.md]).

## How it works
### Calculating Node Height
1. `nodeHeight(node)` is called to determine the vertical space required for a node.
2. It first calls `visibleInputs(node, def)` to count visible inputs, then checks `def.outputs.length`, taking the maximum with 1 to ensure a minimum height.
3. It checks if the node is a preview node and not collapsed using `isPreviewNode(node)` and `previewCollapsed(node)` to determine if a `PREVIEW_SIZE` offset is added.
4. The final height is calculated as `HEADER_HEIGHT + rows * ROW_HEIGHT + NODE_PADDING + picture`.

### Determining Port Position
1. `portPosition(graph, ref, side)` locates the node associated with the `PortRef`.
2. It retrieves the node's definition (`def`) via `NodeRegistry.forNode(node)`.
3. It filters ports to use either `visibleInputs` (for 'in') or `def.outputs` (for 'out').
4. It finds the port's index within the filtered list.
5. The position is calculated relative to the node's `x` and `y`, adjusted by `NODE_WIDTH` if the side is 'out'.

### Calculating Graph Bounds
1. `graphBounds(graph)` calls `graphBoundsOf(graph, nodeHeight)` to wrap all nodes based on their calculated heights.

## Changing it
### Adjusting Node Height Calculation
1. Modify the logic within `nodeHeight(node)` to change how `rows` is determined (e.g., prioritizing outputs over inputs).
2. If changing the height affects visual layout, ensure that any consumers of `nodeHeight` (like `graphBounds` or `groupBox`) are aware of the change.

### Modifying Port Positioning Logic
1. Change the coordinate calculation within `portPosition(graph, ref, side)` to shift the port's X or Y offset.
2. If the change affects how ports are rendered, verify that the geometry primitives in `../../node-graph/canvas/geometry.md` are compatible with the new coordinate system.

## Contracts & pitfalls
- `nodeHeight` relies on `NodeRegistry.forNode(node)` successfully finding a definition; if the registry lookup fails, a minimum height of 1 row is used.
- `portPosition` returns `null` if the node or its definition cannot be found, which must be handled by callers expecting coordinates.
- The calculation of `visibleInputs` depends on the 'mode' setting being correctly present and parsed in the node's definition.

## Configuration
No configuration.
