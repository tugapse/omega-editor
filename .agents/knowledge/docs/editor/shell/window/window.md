# AssetExplorerWindow (`src/editor/shell/window/window.ts`)

This component renders a floating window element that can be moved, resized, or docked within the editor workspace, managing its state via injected services.

## Look here to
- How to change the logic for when the window focuses upon a click inside its iframe.
- Where to modify the behavior when the window is dragged or dropped in the workspace.
- How to trigger the window to pop out from its current docked state.
- Where to find the component responsible for determining the help page associated with this window.
- How to implement custom logic when the window is blurred, specifically regarding iframe focus.

## Not here
- The definition of the window's configuration structure: defined in `WindowConfig` (from `./window.interface`).
- The implementation of docking logic: handled by `DockDragService` ([editor/shell/docking/dock-drag.service.md]) and `dock-zone-labels` ([editor/shell/docking/dock-zone-labels.md]).
- The logic for minimizing or maximizing the window: delegated to `WindowService` ([./window.service.md]).
- The internationalization string access: managed by `scoped` ([i18n/i18n.md]).

## How it works
### Window Initialization and State
1. The component receives `WindowConfig` via the `win` input and a boolean `isActive` input.
2. It computes `maximized` based on `this.win().isMaximized`.
3. It computes `helpPage` by calling `helpPageOf` with the component type from `this.win()`.
4. It initializes `dockMenuAt` as a signal to track the position for the docking menu.
5. It computes `dockItems` by calling `dockMenu`, which internally calls `this.keepBounds()` and then `this.windows.dock(this.win().id, zone)`.

### Handling Window Focus and Interaction
1. On `window:blur`, `onPageBlur` checks if the active element is an `HTMLIFrameElement` contained within the window element; if so, it calls `onWindowClick()`.
2. On `mousedown`, `onWindowClick` calls `this.windows.focus(this.win().id)` to ensure the window receives focus.

### Handling Window Movement and Docking
1. If the window is not maximized, `protected dragged` calls `this.drag.move(x, y)` when a drag event occurs.
2. If the window is not maximized, `protected dropped` calls `this.drag.drop(this.win().id, x, y)` when a drop event occurs.
3. `keepBounds` reads the current position and size from the `frame` element and calls `this.windows.setBounds(this.win().id, { x, y, width, height })` if the window is not maximized.

## Changing it
### Modifying Window Drag/Drop Behavior
1. Update the logic within `protected dragged` or `protected dropped` to alter how `this.drag.move` or `this.drag.drop` are called.
2. If the change affects bounds tracking, ensure `keepBounds()` is called appropriately before or after the drag/drop sequence.
3. If the change requires different state management, consider updating the `WindowConfig` structure and its consumers.

### Controlling Window Pop-Out
1. Modify `protected openOutside` to change the behavior when calling `this.popOut.open(this.win().id)`.
2. If the pop-out action needs to respect window bounds, ensure `this.keepBounds()` is called before invoking `this.popOut.open`.

## Contracts & pitfalls
- The component relies on `this.win()` providing a valid `WindowConfig` object, as `win` is marked as `input.required`.
- `keepBounds()` relies on the `frame` view child being present and correctly representing the window's current bounds when not maximized.
- The `onPageBlur` logic assumes that if the active element is an `HTMLIFrameElement` and it is contained within the window element, it signifies a click *on* the window content.
- The `dockItems` computation relies on `this.windows.dock` correctly registering the docking action for the given `zone`.

## Configuration
No configuration.
