# WorkspaceComponent (`src/editor/shell/workspace/workspace.ts`)

This component manages the visual layout and dynamic resizing behavior of the editor workspace, controlling the dimensions of the left panel, right panel, and footer area.

## Look here to
- How do I change the minimum allowed width for the left panel during resizing?
- Where do I implement logic to trigger a canvas resize after the user stops dragging a panel boundary?
- How can I control the initial visibility of the left, right, or footer panels?
- What is the flow for initiating and completing a panel resize operation?

## Not here
- The core logic for editor operations and canvas resizing is handled by the ([EditorService](/editor/core/editor.service.md)).
- The HTML structure and styling are defined in the associated template and SCSS files.

## How it works
### Initiating Resize
1. A resize handle is clicked, calling `startResize(panel, event)`.
2. `startResize` captures the initial mouse coordinates (`startX`, `startY`) and the current dimensions (`startLeftWidth`, `startRightWidth`, `startFooterHeight`).
3. The `resizing` state is set to the clicked `panel` ('left', 'right', or 'footer').
4. The document cursor style is updated based on the `panel` being resized.

### Tracking Movement and Updating Dimensions
1. While `resizing` is active, `onMouseMove(event)` listens for `document:mousemove`.
2. `onMouseMove` calculates the delta movement (`deltaX`, `deltaY`).
3. Based on the `resizing` state, the corresponding dimension (`leftWidth`, `rightWidth`, or `footerHeight`) is updated, ensuring a minimum size of 50 is maintained (e.g., moving right increases `leftWidth`).

### Finalizing Resize
1. When the mouse button is released, `onMouseUp()` listens for `document:mouseup`.
2. If `resizing` is active, the state is reset to `null`, the cursor is reset to 'default', and `editorService.requestCanvasResize()` is called to finalize the layout change.

## Changing it
### Adjusting Minimum Resize Constraints
1. Modify the `Math.max(50, ...)` calls within `onMouseMove` for the relevant panel ('left', 'right', or 'footer').
2. If the minimum size needs to be dynamic, this component must be refactored to accept a configuration object containing these minimums via `@Input()`.

### Changing Initial Panel Dimensions
1. Modify the default values for `leftWidth`, `rightWidth`, or `footerHeight` at the top of the class.
2. If these dimensions should be configurable per workspace instance, they must be exposed as `@Input()` properties.

## Contracts & pitfalls
- The component relies on `EditorService` being correctly injected to handle the final canvas size update via `requestCanvasResize()`.
- The resizing logic assumes that the initial dimensions (`leftWidth`, `rightWidth`, `footerHeight`) are the correct starting points for the drag operation.
- The `onMouseMove` logic uses `deltaX` and `deltaY` relative to the initial click point; ensure coordinate systems are consistent if this component is used in non-standard containers.

## Configuration
No configuration.
