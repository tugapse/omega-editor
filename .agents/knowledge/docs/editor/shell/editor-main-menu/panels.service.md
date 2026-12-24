# PanelsService (`src/editor/shell/editor-main-menu/panels.service.ts`)

This service manages the visibility and docking state of various editor panels, allowing users to toggle sidebars, footers, and inspector views.

## Look here to
- How to add a new panel toggle option to the main menu?
- Where is the logic to determine if a panel is currently visible (`isShown`)?
- How to programmatically show the Assets Explorer panel?
- What happens when a panel is toggled, specifically regarding docking zones?
- How to change the behavior when the editor is in full-screen mode regarding panel visibility?

## Not here
- The definition of panel keys: defined in `PanelKey` type within this file.
- The structure of the menu item itself: defined by `MenuNode` in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The specific docking zones: defined in [editor/shell/docking/dock-zones.md](/editor/shell/docking/dock-zones.md).

## How it works
### Generating Menu Toggles
1. `toggles()` reads current settings from `EditorSettingsService` to determine the initial checked state of each panel.
2. It constructs an array of `MenuNode` objects, where each node calls `toggle(key)` when clicked.
3. A special entry for 'stats' manually flips `viewport.isEngineStatsVisible` and calls `settings.saveSettings()`.

### Toggling a Panel
1. `toggle(key)` first checks `isShown(key)` to determine the desired state (`show`).
2. It calls `leaveViewportOnly()` to handle full-screen state changes if necessary.
3. It updates the corresponding boolean in `settings.settings.workspace`.
4. If the panel is being shown and has a defined zone in `PANEL_ZONES`, it calls `dock.select(zone, null)` to place it.
5. It handles the mutual exclusivity between 'inspectorFloating' and 'showRightpanel' states.
6. Finally, it calls `changed()` to persist settings and request a canvas resize.

### Showing Assets Explorer
1. `showAssets()` calls `leaveViewportOnly()` to ensure full-screen mode is exited if active.
2. It forces the dock to select the 'bottom' zone.
3. It calls `AssetsExplorerComponent.showDocked()` passing necessary services for rendering.

### Showing Console or Animation Tab
1. `showTab(tab)` calls `leaveViewportOnly()` and forces the dock to select the 'bottom' zone.
2. It updates `settings.settings.workspace.showFooter` to true.
3. It sets the specific tab in `settings.settings.workspace.footerTab` and updates the state via `state.footerTab.set(tab)`.
4. It calls `changed()`.

## Changing it
### Adding a new panel toggle option
1. Define a new key in `PanelKey`.
2. Add the new key to `PANEL_ZONES` if it requires docking.
3. Add a new entry to the `toggles()` return array, using `tr('menu.new_panel_label')` for the label.
4. Implement the logic for the new panel in `toggle(key)` if it requires special handling beyond simple boolean flipping.

### Implementing a new dedicated panel view (e.g., 'newPanel')
1. Add 'newPanel' to `PanelKey` and `PANEL_ZONES`.
2. Add a corresponding entry to `toggles()`.
3. Implement a new method, similar to `showAssets()`, that calls `this.dock.select()` and renders the specific component/view for 'newPanel'.

## Contracts & pitfalls
- `isShown(key)` assumes that if `host.host?.isFullScreen` is true, no panels are shown, regardless of settings.
- The toggle logic for 'inspectorFloating' and 'showRightpanel' is coupled: toggling one implicitly affects the other.
- Changes to `settings.settings.workspace` must be followed by a call to `changed()` to ensure persistence and UI updates.
- `leaveViewportOnly()` relies on `host.host?.toggleFullscreen()` existing and functioning correctly.

## Configuration
No configuration.
