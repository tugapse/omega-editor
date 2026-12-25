# GraphCanvas (`src/editor/shader-graph/canvas/graph-canvas.ts`)

This component manages the visual representation of the shader graph, handling user interactions like panning, zooming, node selection, linking ports, and displaying the context menu on the canvas area.

## Look here to
- Implement a new interaction mode, such as a specific drag behavior or selection method.
- Modify how the canvas view (zoom/pan) is initialized or updated based on graph bounds.
- Change the logic for when a right-click menu appears or what it contains.
- Adjust how nodes are selected via a drag box on the background.
- Alter the process of connecting two ports during a link drag operation.

## Not here
- The definition of a node or port structure: see `../model/graph-types`.
- The state management of the graph data: see `../state/shader-graph.state`.
- The visual representation of individual nodes: see `./graph-node-view`.
- The palette of available nodes: see `./node-palette`.

## How it works
### Initializing View Frame
1. `frame()` calculates the necessary zoom and offset (`view`) to fit the entire graph bounds (`graphBounds(this.state.graph())`) within the host element's dimensions.
2. The calculated `view` is set using `this.view.set()`.

### Handling Pointer Down
1. `onBackgroundDown(event)` checks the button pressed:
    - Button 0 (Left): Sets `gesture` to `'box'` (selection box) and captures the pointer.
    - Button > 2 (Right/Middle): Sets `gesture` to `'pan'` and captures the pointer.
2. If a port is pressed (`onPortPress`), the gesture is set to `'link'`, and the state is updated to disconnect the existing link if it's an input being dragged.

### Handling Pointer Move
1. `onMove(event)` checks the active `gesture`:
    - If `'box'`, it updates the `marquee` signal based on the current pointer position relative to the start point.
    - If `'pan'`, it updates `this.view` by calculating the delta movement (`dx`, `dy`) and updating the view signals.
    - If `'move'`, it calls `this.state.moveNodes()` using the calculated delta, updating the node positions.
    - If `'link'`, it calls `updateLoose(event)` to draw the connecting line preview.

### Handling Pointer Up
1. `onUp(event)` checks the active `gesture`:
    - If `'box'`, it calculates the selection box using `boxBetween()` and calls `this.state.selectMany()` on the nodes within that box.
    - If `'pan'`, it checks if movement occurred; if not, it triggers `openMenu()` if the right button was used.
    - If `'link'`, it attempts to connect the source port (`g.from`) to the target port found via `portAt()`. If connection is refused, it emits a notice.

### Zooming
1. `onWheel(event)` prevents default behavior and updates `this.view` by scaling the current zoom level based on `event.deltaY`, adjusting the translation (`x`, `y`) to keep the mouse cursor position fixed during the zoom.

## Changing it
### Modifying Node Movement Logic
1. Update the calculation within `onMove` for the `'move'` gesture, specifically how `(event.clientX - g.x) / zoom` is calculated, if the scaling factor needs adjustment.
2. Ensure `this.state.moveNodes` is called with the correct selection set derived from `this.state.selection()`.

### Changing Canvas Initialization Behavior
1. Modify the bounds calculation or the scaling logic inside `frame()` to change how the initial zoom level is determined based on screen size versus graph size.

## Contracts & pitfalls
- The component relies on `ShaderGraphState` to hold the authoritative graph data; view changes must flow through state updates.
- Coordinate transformations (`toCanvas`) assume the host element's position is correct relative to the viewport.
- The right-click menu behavior is complex: it opens on background down if no gesture is active, or based on `elementFromPoint` if a gesture is active.
- The link drawing logic relies on `portAt()` correctly identifying the target port element via `elementFromPoint`.

## Configuration
No configuration.
