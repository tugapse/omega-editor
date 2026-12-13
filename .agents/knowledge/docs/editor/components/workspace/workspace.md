# WorkspaceComponent (`editor/components/workspace/workspace.ts`)

This component manages the layout and resizability of the main editor workspace panels (left sidebar, right sidebar, and footer).

## Look here to
- change the initial dimensions of the left, right, or footer panels
- implement custom resizing behavior for the workspace panels
- trigger a canvas resize event after the user finishes resizing the workspace
- modify the minimum size constraints for the panels during resizing

## Not here
- The core logic for editing content: handled by [EditorService](/editor/services/editor.service.md).
- The HTML structure and styling: defined in `workspace.html` and `workspace.scss`.

## How it works
### Resizing Flow
1. The user initiates resizing by calling `startResize(panel, event)` on a panel boundary, which sets `this.resizing` and captures initial coordinates/sizes.
2. The `@HostListener('document:mousemove')` captures mouse movement, and if `this.resizing` is set, it calculates `deltaX` and `deltaY`.
3. Based on `this.resizing` ('left', 'right', or 'footer'), `leftWidth`, `rightWidth`, or `footerHeight` is updated, ensuring a minimum size of 50.
4. The `@HostListener('document:mouseup')` is triggered, which resets `this.resizing` and calls `this.editorService.requestCanvasResize()` to notify the editor of the new dimensions.

## Changing it
### Adjusting Panel Minimum Sizes
1. Modify the `Math.max(50, ...)` calls within `onMouseMove` to change the minimum allowed size for the respective panel.
2. If a different minimum size is required, update the corresponding initial size variables (`leftWidth`, `rightWidth`, `footerHeight`) if they are used as defaults.

### Changing Resize Triggers
1. Modify the `startResize` method to change which panel types ('left', 'right', 'footer') are supported for resizing.
2. If new panel types are added, update the logic inside `onMouseMove` to handle the new `this.resizing` state and update the corresponding dimension.

## Contracts & pitfalls
- The component relies on `EditorService` to correctly process the dimension changes via `requestCanvasResize()`.
- Resizing logic assumes that moving the mouse in a certain direction corresponds to increasing/decreasing the dimension as implemented (e.g., moving right increases `leftWidth`).
- The component enforces a minimum size of 50 for all panels; this limit must be respected unless explicitly changed.

## Configuration
No configuration.
