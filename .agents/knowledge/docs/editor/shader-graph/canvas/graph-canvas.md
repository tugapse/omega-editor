# GraphCanvas (`src/editor/shader-graph/canvas/graph-canvas.ts`)

This component manages the visual representation of the shader graph, handling all user interactions such as panning, zooming, node selection, linking ports, and opening context menus on the canvas area.

## Look here to
- Implement a new interaction mode like dragging a group boundary.
- Modify how the view transforms (pan/zoom) are calculated based on canvas size.
- Change the logic for determining which nodes are available/unavailable based on the current subgraph type.
- Adjust the behavior when linking a port input from a connected output.
- Modify the keyboard shortcuts for graph operations (e.g., undo/redo).

## Not here
- The underlying graph data structure or node/port definitions: managed by `ShaderGraphState` ([../state/shader-graph.state.md]).
- The visual representation of individual nodes or groups: handled by `GraphNodeView` and `GraphGroupView` ([./graph-node-view.md], [./graph-group-view.md]).
- The palette UI logic: handled by `NodePalette` ([../palette/node-palette.md]).

## How it works
### Initializing View and State
1. The component initializes its view state (`view`) to `{ x: 0, y: 0, zoom: 1 }` and injects `ShaderGraphState`.
2. The `transform` computed property generates the CSS `translate` and `scale` string based on the current `view` signal.
3. The `links` computed property iterates over `state.graph().links`, calculates the start and end points using `portPosition`, and generates link path data.

### Handling Mouse/Pointer Events
1. `onBackgroundDown` captures the pointer, setting the initial `gesture` (either 'box' for selection or 'pan' for panning) based on the mouse button pressed.
2. `onMove` updates the state based on the active `gesture`:
    - If 'box', it updates the `marquee` signal.
    - If 'pan', it updates the `view` signal by accumulating delta movement.
    - If 'move', it calls `state.moveNodes` using the calculated canvas delta.
3. `onUp` finalizes the gesture:
    - If 'box', it calculates the final selection box using `boxBetween` and calls `state.selectMany`.
    - If 'pan' and button is 2, it calls `openMenu`.
    - If 'link', it attempts to connect the dragged port to a target port using `state.connect`, emitting a notice if refused.

### Opening Context Menu
1. `onContextMenu` checks if no gesture is active and calls `openMenu` to determine the context based on the element under the cursor.
2. `openMenu` uses `elementFromPoint` to find the element, determines if it's a node or group, and sets the `menu` state.

### Adding Nodes from Palette
1. `openPaletteAtCentre` or `openPalette` sets the `palette` signal.
2. `addFromPalette` reads the `palette` state, calls `state.addNode` with the canvas coordinates, and clears the palette.

## Changing it
### Adjusting Zoom/Pan Behavior
1. Modify the `onWheel` method to change the zoom factor calculation (`Math.exp(-event.deltaY * 0.0015)`).
2. Modify the `onMove` logic for 'pan' to change how `dx` and `dy` are calculated or applied to `this.view()`.

### Changing Selection Box Logic
1. Modify `onUp` when `g.kind === 'box'` to change how `boxBetween` is called or how `state.selectMany` is invoked.
2. Modify `onBackgroundDown` to change the condition for setting `g.add` (shift/ctrl/meta key detection).

### Modifying Menu Item Actions
1. Update `onMenuPick` to change the logic executed when a specific `id` is picked (e.g., changing `state.duplicate()` to a different state method).

## Contracts & pitfalls
- The component relies on `ShaderGraphState` to hold the definitive state of nodes, links, and selection.
- `onMove` assumes that if a gesture is active, the pointer ID matches the event pointer ID; otherwise, it ignores the event.
- `onUp` for linking relies on `portAt` successfully finding a target port with `side === 'in'`.
- The `frame()` method calculates zoom based on the host element's bounding rectangle relative to graph bounds, which dictates the initial view scale.
- The right-click context menu behavior is complex: it opens on `onContextMenu` unless a gesture is active, or it opens on `onUp` if the button is 2 and no gesture is active.

## Configuration
No configuration.
