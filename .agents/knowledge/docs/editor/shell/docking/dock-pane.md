# DockPane (`editor/shell/docking/dock-pane.ts`)

This component manages a specific zone within the workspace, rendering either the zone's own panel or a set of docked windows within that zone.

## Look here to
- How to display the zone's own panel versus docked windows in the `editor-dock-pane`
- Where to find the current active window ID for a given `DockZone`
- How to control the visibility of the zone's own panel using the `sceneOnly` input
- What services (`DockService`, `WindowService`) are used to manage docking state within this pane

## Not here
- The definition or structure of a `DockZone` or `DockPanel` ([editor/shell/docking/dock-tabs.md] for `DockTabs`)
- The logic for focusing a window when a user clicks on a docked layer ([editor/shell/docking/dock-pane.ts] uses `windows.focus(win.id)`)
- The implementation details of the `WindowContentDirective` ([editor/shell/docking/dock-pane.ts] imports it)

## How it works
### Rendering Docked Windows and Panel
1. The component checks if `dock.windowsIn(zone()).length` is greater than zero AND if `sceneOnly()` is false.
2. If true, it renders `<editor-dock-tabs [zone]="zone()" [panel]="panel()" />`.
3. It renders a main `div.body` containing two layers:
    a. The "own" layer, which displays `<ng-content />` if `panel()` is truthy and `shown` is not null.
    b. A loop iterates over `dock.windowsIn(zone())`. For each window, a layer is rendered, which is shown only if `shown === win.id`. Clicking this layer calls `windows.focus(win.id)`.

## Changing it
### Changing the default behavior for showing the zone's own panel
1. Modify the logic within `protected get shown()` to override the default behavior derived from `this.dock.shownIn(this.zone(), !!this.panel())`.
2. Ensure the new logic respects the `sceneOnly()` input if that behavior needs to be maintained.

## Contracts & pitfalls
- The component relies on `DockService` (`dock`) to provide the list of windows in the zone via `dock.windowsIn(zone())`.
- The `shown` property determines which layer is visible; if `sceneOnly()` is true, `shown` is always null, hiding all docked windows.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must trigger Angular change detection explicitly if inputs change.

## Configuration
No configuration.
