# Geometry Utilities (`src/editor/node-graph/canvas/geometry.ts`)

This file provides fundamental geometric calculations and constants necessary for rendering and interacting with elements within the node-graph canvas, such as node sizing, bounding boxes, and link path generation.

## Look here to
- Find the standard width and height constants for nodes and graph elements.
- Calculate the bounding box that encompasses all nodes within a given graph.
- Determine the precise SVG path string for a link connecting two points.
- Calculate the bounding box for a group, accounting for padding and header height.
- Check if two defined rectangular areas (boxes) overlap on the canvas.

## Not here
- The definition of a node or graph structure itself; these are imported from [../model/graph-types](/src/editor/node-graph/model/graph-types.md).
- Logic for how nodes are positioned or how the graph is rendered; this file only provides the geometry tools.

## How it works
### Calculating Node Box
1. Call `nodeBoxOf(node, height, width)` to create a `Box` representing a single node, using the node's coordinates and provided dimensions.

### Calculating Graph Bounds
1. Call `graphBoundsOf(graph, heightOf, widthOf)`: It iterates over all nodes in the `graph`, calculates the min/max X and Y coordinates based on the provided dimension functions, and returns the overall `Box` or `null` if the graph has no nodes.

### Calculating Group Bounds
1. Call `groupBoxOf(graph, group, heightOf, widthOf)`: It first filters graph nodes belonging to the `group`, calculates the `nodeBoxOf` for each member, and then calculates the overall bounding box by taking the minimum coordinates and adding/subtracting `GROUP_PADDING` and `GROUP_HEADER`.

### Checking Overlap
1. Call `boxesTouch(a, b)`: It performs a standard Axis-Aligned Bounding Box (AABB) intersection test on two provided `Box` objects.

## Changing it
### Adjusting Node Dimensions
1. Modify `NODE_WIDTH`, `HEADER_HEIGHT`, or `ROW_HEIGHT` constants at the top of the file.
2. If changing these affects rendering logic elsewhere, ensure dependent components that use these constants are updated.

### Modifying Link Curve Behavior
1. Change the `bend` calculation within `linkPath(a, b)` to alter how aggressively the Bezier curve bends between two points.

## Contracts & pitfalls
- `linkPath` assumes the link starts at the output side of point `a` and enters the input side of point `b` for its curve calculation.
- `groupBoxOf` relies on the provided `heightOf` and `widthOf` functions accurately reflecting the node's size at its given position.
- `graphBoundsOf` and `groupBoxOf` return `null` if the input collection (nodes or group members) is empty.
- `boxesTouch` is a strict overlap check; touching edges do not count as touching unless the coordinates overlap.

## Configuration
No configuration.
