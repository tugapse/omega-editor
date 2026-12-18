# PanelsService (`editor/shell/editor-main-menu/panels.service.ts`)

This service manages the visibility and state of various panels surrounding the editor viewport, providing the logic for menu interactions related to panel toggling and display.

## Look here to
- How do I add a new panel toggle option to the main menu?
- Where is the logic to show the Assets Explorer component?
- How is the editor's fullscreen state managed when panels are toggled?
- What triggers a canvas resize after a panel state change?

## Not here
- The definition of the panel menu structure: found in `editor/shell/context-menu/context-menu.model.md`.
- The implementation details of the Assets Explorer component: found in [editor/assets/explorer/assets-explorer.component.md](/editor/assets/explorer/assets-explorer.component.md).
- The core editor functionality: found in [editor/core/editor.service.md](/editor/core/editor.service.md).

## How it works
### Generating Panel Menu Toggles
1. `toggles()` reads the current workspace and viewport settings from `EditorSettingsService`.
2. It constructs an array of `MenuNode` objects, where each node represents a panel toggle action.
3. The action for panel toggles calls `toggle(key)`, which flips the corresponding boolean in the workspace settings and calls `changed()`.

### Toggling a Panel
1. `toggle(key)` first calls `leaveViewportOnly()` to ensure the editor is not in a viewport-only state.
2. It inverts the boolean state for the specified panel (`workspace[key] = !workspace[key]`).
3. If the 'inspectorFloating' panel is being turned off, it automatically enables 'showRightpanel' if it is currently off.
4. It calls `changed()` to persist settings and request a canvas resize.

### Showing Assets Explorer
1. `showAssets()` calls `leaveViewportOnly()` to manage fullscreen state.
2. It then calls `AssetsExplorerComponent.showDocked()`, passing necessary services for component initialization.

### Showing Console Panel
1. `showConsole()` calls `leaveViewportOnly()`.
2. It sets `workspace.showFooter` to true and sets `footerTab` to 'console' within `EditorSettingsService`.
3. It updates the state using `EditorStateService` and calls `changed()`.

### Persisting Changes
1. `changed()` saves the current settings via `EditorSettingsService.saveSettings()`.
2. It schedules a canvas resize request on the editor via `setTimeout` and `EditorService.requestCanvasResize()`.

## Changing it
### Adding a New Panel Toggle
1. Define a new `PanelKey` type member.
2. Add a new entry to the `toggles()` return array, using the appropriate localized label from `tr()`.
3. Implement the logic for the new panel in `toggle(key)` if necessary, ensuring `leaveViewportOnly()` is called.
4. If the new panel requires specific side effects (like setting a footer tab), implement a dedicated method similar to `showConsole()` and call it from the menu definition.

### Modifying Panel Visibility Logic
1. Locate the `toggle(key)` method.
2. Adjust the conditional logic within `toggle(key)` if the relationship between panels (e.g., inspectorFloating affecting showRightpanel) needs to change.
3. Ensure `this.changed()` is called after any state mutation to persist changes.

## Contracts & pitfalls
- The `toggles()` method relies on `EditorSettingsService.settings` containing valid keys for `PanelKey` types (`showLeftpanel`, `showRightpanel`, etc.).
- Changes to panel visibility must be followed by calling `this.changed()` to ensure settings persistence and canvas resizing.
- The `toggle` method has a specific contract: if 'inspectorFloating' is disabled, 'showRightpanel' must be enabled if it was previously off.
- `leaveViewportOnly()` assumes `EditorHostService.host` exists and has a `toggleFullscreen()` method.

## Configuration
No configuration.
