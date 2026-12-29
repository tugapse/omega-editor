# PaneResizer (`editor/shell/workspace/pane-resizer.ts`)

This component renders the visual separator bar between panes, managing the resizing interaction and updating the layout state via `WorkspaceLayoutService`.

## Look here to
- How to change the default size when a user double-clicks the resizer bar.
- Where to modify the logic that restricts the maximum size of a pane during resizing.
- How to trigger a resize operation programmatically from another component.
- What controls the visual appearance and behavior of the resizer bar (e.g., cursor type, hover state).

## Not here
- The definition of pane sizes: found in `../docking/workspace-layout.service.ts` (specifically `DEFAULT_SIZES`).
- The definition of pane identifiers: found in `../docking/workspace-layout.service.ts` (specifically `PaneId`).
- The logic for determining if a pane is tall/horizontal: found in `../docking/workspace-layout.service.ts` (specifically `TALL_PANES`).

## How it works
### Resizing Flow
1. The component initializes, injecting `WorkspaceLayoutService` and determining if it is horizontal via `horizontal()`.
2. On `pointerdown` (starting the resize), `start(event)` captures the pointer, records the initial position (`this.from.at`) and the current pane size (`this.from.size`), and emits `resizing` as true.
3. On `pointermove`, `move(event)` calculates the displacement (`moved`) and calls `this.layout.resize()` using the new position, adjusting the size based on whether `after()` is true.
4. On `pointerup` or `lostpointercapture`, `end()` is called, which saves the new layout state via `this.layout.save()` and emits `resizing` as false.
5. On `dblclick`, `reset()` is called, which forces the pane size back to the value defined in `DEFAULT_SIZES` for that pane and saves the layout.

### Size Fitting Logic
1. The `fit(size)` method is called during resizing to ensure the requested size does not exceed the available space.
2. If `keep()` is set to a non-zero value, the available space is calculated as the parent's dimension minus `this.keep()`.
3. The final size is the minimum of the requested `size` and the calculated available space.

## Changing it
### Changing the maximum size constraint
1. Modify the `fit(size)` method in `PaneResizer` to alter the calculation of available space.
2. If the constraint depends on the parent element's dimensions, ensure the parent element structure remains stable.

### Changing the double-click reset behavior
1. Modify the `reset()` method in `PaneResizer` to use a different default size source or calculation instead of `DEFAULT_SIZES[this.pane()]`.
2. Ensure `this.layout.save()` is called after the resize to persist the reset state.

## Contracts & pitfalls
- The component relies on `WorkspaceLayoutService` to provide current sizes via `this.layout.sizes()[this.pane()]` during `start()`.
- The `fit()` method assumes `this.host.parentElement` exists when `keep()` is active; failure to provide a parent will result in the unconstrained size being used.
- Resizing logic depends on `this.after()` correctly determining if the movement should increase or decrease the pane size relative to the initial state.
- The `resizing` output must be consumed by logic that handles pointer capture/release correctly to prevent orphaned drag operations.

## Configuration
No configuration.
