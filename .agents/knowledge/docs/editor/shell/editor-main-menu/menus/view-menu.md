# ViewMenu (`src/editor/shell/editor-main-menu/menus/view-menu.ts`)

This file constructs the list of menu items displayed in the main editor view menu, controlling aspects like viewport mode, gizmo selection, and aspect ratio.

## Look here to
- How to add a new view mode option (e.g., a new scene view type)
- Where to modify the available gizmo modes and their associated shortcuts
- How to change the logic for enabling or disabling the 'tool' menu based on the current view mode
- Where to hook into the list of panels that appear in the view menu
- How to adjust the default behavior or options for the game aspect ratio selection

## Not here
- The definition of a menu item structure: defined in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The implementation of setting the view mode: handled by [editor/core/editor.service.md](/editor/core/editor.service.md).
- The logic for toggling fullscreen state: managed by [editor/core/editor-host.service.md](/editor/core/editor-host.service.md).

## How it works
### Generating the main menu items
1. `ViewMenu.items()` is called to generate the menu structure.
2. It retrieves the current view mode using `this.editor.viewMode()`.
3. It constructs the list, including radio buttons for 'scene-view' and 'game-view', and a toggle for 'view-2d'.
4. It conditionally includes the 'tool' menu, which calls `this.tools()`.
5. It maps over `GAME_ASPECTS` from [editor/viewport/camera/game-view.md](/editor/viewport/camera/game-view.md) to create aspect ratio options.
6. It appends the toggles provided by `this.panels.toggles()`.
7. It adds the 'viewport-only' item, checking the fullscreen state via `this.host.host?.isFullScreen`.

### Generating the tool submenu
1. `ViewMenu.tools()` is called to generate the nested tool menu.
2. It reads the current `GizmoMode` and `TransformSpace` from `this.editor`.
3. It constructs specific `MenuNode` entries for Translate, Rotate, and Scale gizmo modes, using helper functions `gizmo` and `axes`.
4. It includes separator nodes before the axis options.

## Changing it
### Adding a new Gizmo Mode
1. Define the new mode in [editor/viewport/gizmos/gizmo-mode.enum.md](/editor/viewport/gizmos/gizmo-mode.enum.md).
2. Add a new entry to the `tools()` method in `ViewMenu` using the `gizmo` helper, providing the new mode, a label from `tr()`, and a shortcut.

### Modifying Game Aspect Ratio Options
1. Update the list of available aspects in [editor/viewport/camera/game-view.md](/editor/viewport/camera/game-view.md).
2. Modify the mapping logic within `ViewMenu.items()` to reflect any changes in how the aspect ratio is checked or set.

## Contracts & pitfalls
- The 'tool' menu is disabled if the current view mode is 'game'.
- The 'view-2d' menu item is disabled if the current view mode is 'game'.
- The 'viewport-only' item relies on `this.host.host` existing to check fullscreen status; if `host.host` is null, the checked state will be false.

## Configuration
No configuration.
