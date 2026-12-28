# GraphCanvasHost (`src/editor/node-graph/canvas/graph-canvas-host.ts`)

This file defines the `GraphCanvasHost` contract, which serves as the interface between a generic `NodeGraphCanvas` component and specific graph editor implementations (like Visual Scripting or Shader Graph).

## Look here to
- How do I access the current list of rendered nodes, links, or groups on the canvas?
- Where do I find the methods to manipulate node selection, grouping, or canvas state (e.g., `undo`, `connect`)?
- What is the contract defining the required methods and signals for any custom graph editor implementation?
- How can I query the geometry of ports or determine which nodes fall within a specific bounding box?

## Not here
- The actual implementation details of how nodes are rendered or how signals are managed (these are implementation concerns of the consuming editor).
- The definition of the underlying graph data structures like `GraphGroup` or `GraphLink` (these are in `../model/graph-types`).
- The specific visual representation of nodes or links (these are handled by `CanvasNodeView` and `CanvasLinkView` structures).

## How it works
### Initialization via Dependency Injection
1. The `GRAPH_CANVAS_HOST` InjectionToken is provided to the `NodeGraphCanvas`.
2. The consuming editor provides an object implementing the `GraphCanvasHost` interface, which exposes signals for current state (`nodes`, `links`, `groups`, `selection`, `paletteEntries`, `rawLinks`) and methods for interaction.

### State Manipulation Flow
1. To modify the canvas, an external caller invokes methods on the host object, such as `addNode(type, x, y)` or `connect(from, to)`.
2. These methods internally update the underlying state, which is then reflected externally via the exposed `Signal` properties.

## Changing it
### Modifying Canvas Interaction Logic
1. Update the `GraphCanvasHost` interface definition to add new methods (e.g., a new selection method).
2. Ensure the consuming editor implementation provides the corresponding method.
3. Update any components that rely on the host to consume the new method via the `GRAPH_CANVAS_HOST` token.

### Changing Canvas Geometry Queries
1. Modify the implementation of `portPosition(ref, side)` or `bounds()` within the editor implementation.
2. Verify that consuming components correctly handle the returned `Place | null` or `Box | null` values.

## Contracts & pitfalls
- The consuming editor *must* provide an object implementing `GraphCanvasHost` when `GRAPH_CANVAS_HOST` is requested.
- State changes are driven by calling methods (`addNode`, `connect`, etc.), which update the signals; direct mutation of the signals is not the intended flow.
- The `connect` method returns a refusal message string or `null` on success; this return value must be handled by the caller.
- `portPosition` returns `null` if the port is hidden, which must be respected by rendering logic.

## Configuration
No configuration.
