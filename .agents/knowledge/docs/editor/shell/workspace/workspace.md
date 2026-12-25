# WorkspaceComponent (`editor/shell/workspace/workspace.ts`)

This component manages the overall layout of the editor, including the visibility of panels, the docking zones, and coordinating canvas resizing based on layout changes.

## Look here to
- How to control the visibility of the left, right, or footer panels in the workspace?
- Where is the logic for triggering a canvas resize when the main editor area changes size?
- How are the default panel definitions (scene tree, inspector, etc.) configured?
- What happens when the component is destroyed regarding observers and drag measurements?

## Not here
- The core logic for editing or rendering content is handled by the editor service ([editor/core/editor.service.md](/editor/core/editor.service.md)).
- The definitions for docking zones and panels are managed by services like [DockService](/editor/shell/workspace/workspace.md) and [WorkspaceLayoutService](/editor/shell/workspace/workspace.md).
- Internationalization strings are managed via [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initialization and Measurement
1. On `ngAfterViewInit`, the `drag.measure` function is set to calculate the bounding boxes for the workspace area and the main editor area, incorporating current layout sizes from `layout.sizes()`.
2. A `ResizeObserver` is initialized and attached to the main editor element (`this.main()`).
3. The observer watches for size changes on the main element; if not currently resizing and the element has width, it calls `editor.requestCanvasResize()`.

### Handling Resizing State
1. The `onResizing` method is called to set the internal `resizing` flag.
2. If `resizing` becomes false, `editor.requestCanvasResize()` is called, ensuring the canvas updates after layout adjustments are complete.

## Changing it
### Adjusting Panel Visibility
1. Modify the input binding for `showLeft`, `showRight`, or `showFooter` on `WorkspaceComponent`.
2. If the change requires updating the visual representation of the panels, ensure the corresponding template (`./workspace.html`) reflects the new input state.

### Modifying Default Panel Definitions
1. Change the `panels` record within `WorkspaceComponent`.
2. Update the title or icon strings using the `tr()` function, which relies on the internationalization system ([i18n/i18n.md](/i18n/i18n.md)).

## Contracts & pitfalls
- The `drag.measure` function must be correctly set in `ngAfterViewInit` to provide accurate bounding boxes for the docking system.
- The `ResizeObserver` must be disconnected in `ngOnDestroy` to prevent memory leaks.
- The `has` method relies on `this.sceneOnly()` being false to check for panel visibility, meaning if `sceneOnly` is true, no zones are considered "on screen" unless they have docked windows.
- The `onResizing` method must be called externally to correctly manage the `resizing` flag before canvas resizing is requested.

## Configuration
No configuration.
