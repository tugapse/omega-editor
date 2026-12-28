# NodeGraphCanvas (`src/editor/node-graph/canvas/graph-canvas.ts`)

This component manages the interactive rendering surface for the node graph, handling panning, zooming, node/group selection, context menus, and port linking.

## Look here to
- change the zoom level or panning behavior on the canvas
- implement a new gesture type (e.g., rotation) on the canvas
- modify how nodes are selected via marquee box drawing
- adjust the logic for opening the node palette when a port is pressed
- change the default behavior when a right-click occurs on the canvas background
- alter the keyboard shortcuts for undo/redo or grouping

## Not here
- Node data structure definitions: referenced via `PortRef` from [../model/graph-types.md].
- Node/Group rendering logic: handled by `SharedGraphNodeView` and `GraphGroupView`.
- Node selection state management: handled by `this.host.selection()`.
- Node palette content: defined by `SharedNodePalette`.

## How it works
### Initializing Canvas Interaction
1. The component initializes with a default view state (`{ x: 0, y: 0, zoom: 1 }`) via `protected readonly view`.
2. Event listeners are attached to the host element for `pointerdown`, `pointermove`, `pointerup`, `wheel`, `contextmenu`, and `keydown`.
3. `onBackgroundDown` captures the initial pointer event, setting the `gesture` state to either 'box' (if left/middle mouse) or 'pan' (if right mouse).
4. `onMove` processes the ongoing gesture: updating the `view` for panning, setting the `marquee` state for box selection, or calling `this.host.moveNodes` for node dragging.
5. `onUp` finalizes the gesture: executing selection logic based on the 'box' gesture, or attempting to connect a link based on the 'link' gesture.

### Opening Context Menu
1. `onContextMenu` is triggered on right-click. If no active gesture exists, it calls `openMenu` using the pointer coordinates.
2. `openMenu` determines if the click was over a node or group element to populate the `menu` state.
3. `protected onMenuPick` handles the selection from the menu, calling host methods like `this.host.groupSelected()` or `this.host.removeSelected()`.

### Linking Ports
1. `onPortPress` is triggered when a port is pressed. If the press is on an input port, it checks for existing links and potentially disconnects them before setting the `gesture` to 'link'.
2. `onMove` updates the `loose` signal by calling `updateLoose`, which calculates the path between the port's output position and the current pointer position.
3. `onUp` checks if the gesture was 'link'. If so, it finds the target port using `portAt` and calls `this.host.connect`, emitting a notice if the connection is refused.

## Changing it
### Changing Zoom Behavior
1. Modify the zoom calculation within `protected onWheel` to change the rate of zoom change (e.g., changing `0.0015`).
2. Adjust the bounds checking logic in `frame()` if the minimum/maximum zoom limits need modification.

### Modifying Node/Group Selection via Marquee
1. Change the threshold in `protected onMove` for the 'box' gesture to alter when the marquee is considered "moved."
2. Update the logic in `protected onUp` to change how `this.host.selectMany` is called when the box is finalized (e.g., changing `g.add` logic).

### Implementing a New Canvas Interaction
1. Add a new type to the `Gesture` union type.
2. Update `onBackgroundDown` to recognize the new input condition and set the `gesture` state accordingly.
3. Implement the corresponding logic within `onMove` and `onUp` to handle the new gesture's state transitions and final actions.

## Contracts & pitfalls
- The component relies heavily on `this.host` methods (e.g., `this.host.selection()`, `this.host.addNode()`) to manage the underlying graph state; changes to these host contracts will break this component.
- The `view` signal controls all coordinate transformations (`toCanvas`, `transform`), so any change to panning/zooming must be consistent across all methods using `this.view()`.
- The `drags` counter is a global mutable state (`let drags = 0;`) used to generate unique drag IDs; ensure this counter is managed correctly if concurrency is introduced.
- The `onPortPress` logic for detaching links relies on finding specific links in `this.host.rawLinks()`; ensure link representation remains stable.

## Configuration
No configuration.
