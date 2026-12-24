# WindowDock (`editor/shell/window-dock/window-dock.ts`)

This component renders the minimized windows strip located under the workspace, allowing users to click to restore a window.

## Look here to
- modify how the list of minimized windows is filtered
- change the component's change detection strategy
- access the underlying list of all windows via `WindowService`
- update the localized strings used within the dock component

## Not here
- The definition of a single window instance: see [editor/shell/window/window.md](/editor/shell/window/window.md)
- The core logic for managing window state: see [editor/shell/window/window.service.md](/editor/shell/window/window.service.md)
- The implementation details of the Icon component: see [app/components/icon/icon.md](/app/components/icon/icon.md)

## How it works
### Initialization and Data Binding
1. The `WindowDock` component injects `WindowService` to access window state.
2. `this.open` is created by converting the observable `this.windows.windows$` into a signal using `toSignal`.
3. `this.minimized` is a computed signal that filters the current list of open windows (`this.open()`) to return only those where `w.isMinimized` is true.

## Changing it
### Adjusting Window Filtering Logic
1. Modify the logic inside the `computed` function defining `this.minimized` to change the criteria for which windows appear in the dock.
2. Ensure any changes to filtering logic are consistent with how `WindowService` reports window states.

## Contracts & pitfalls
- The component relies on `WindowService` providing a stable `windows$` observable stream.
- The component assumes that the objects emitted by `windows$` possess an `isMinimized` boolean property.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must trigger explicit change detection or rely on signal updates.

## Configuration
No configuration.
