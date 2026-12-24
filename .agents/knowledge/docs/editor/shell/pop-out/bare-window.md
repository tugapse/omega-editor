# BareWindow (`src/editor/shell/pop-out/bare-window.ts`)

This file manages the lifecycle and state transitions of a window instance that is presented without standard window controls, specifically handling its minimization and restoration to a full or minimized state.

## Look here to
- How to change the minimum width of the minimized window state?
- Where is the logic to restore the window to its previous size after minimization?
- How should the window react when the user manually resizes it beyond the pop-out bar height?
- How to hook into the minimize/maximize events from the `PopOutBar` component?

## Not here
- The definition or implementation of the `PopOutBar` component itself ([./pop-out-bar.md](/src/editor/shell/pop-out/pop-out-bar.md)).
- The global application lifecycle management ([environment.md](/environment.md)).

## How it works
### Initializing the BareWindow
1. The `BareWindow` constructor is called, receiving window context, placement element, application references, and window metadata.
2. A `PopOutBar` component is created using `createComponent` and configured with the provided title and icon.
3. Event listeners are subscribed to the `PopOutBar` instance: `minimize` triggers `this.toggle()`, and `maximize` triggers the provided `maximize` callback.
4. The `PopOutBar`'s host view is attached to the page, and the bar element is prepended to the provided `place` element.
5. A global 'resize' listener is attached to the window instance (`page`).

### Toggling Minimization State
1. `toggle()` is called, which checks if `restoreTo` is set.
2. If `restoreTo` exists, `setRestore(null)` is called, and the window is resized to the stored `restoreTo` dimensions, exiting the minimized state.
3. If `restoreTo` is null, the current dimensions are saved into `restoreTo`, and the window is resized to the fixed `MINIMIZED_WIDTH` and a calculated height.

### Handling Window Resizing
1. The `onResize` listener fires whenever the window is resized.
2. If `this.restoreTo` is set (meaning the window is currently minimized), `settle()` is called.
3. `settle()` uses `setTimeout` to wait 300ms; if `this.restoreTo` is still set AND the window height exceeds `POP_OUT_BAR_HEIGHT + SLACK`, `setRestore(null)` is called, effectively restoring the window.

## Changing it
### Adjusting the minimization threshold for automatic restoration
1. Modify the `SLACK` constant in `src/editor/shell/pop-out/bare-window.ts` to change the height buffer before automatic restoration occurs.
2. Modify the `POP_OUT_BAR_HEIGHT` constant in `src/editor/shell/pop-out/bare-window.ts` if the bar's height changes.

### Changing the minimized window dimensions
1. Update the `MINIMIZED_WIDTH` constant in `src/editor/shell/pop-out/bare-window.ts` to change the fixed width when minimized.
2. Adjust the calculation within `toggle()` if the height calculation needs modification.

## Contracts & pitfalls
- The `PopOutBar` component must correctly emit events for `minimize` and `maximize` for this logic to function.
- The `page` object passed to the constructor must correctly implement `resizeTo(width, height)` and expose `outerWidth`, `outerHeight`, and `innerHeight`.
- The automatic restoration logic relies on a 300ms delay (`settling` timeout); rapid resizing might require tuning this delay.
- The `restoreTo` state is only set upon entering the minimized state via `toggle()`.

## Configuration
No configuration.
