# ViewMenu (`src/editor/shell/editor-main-menu/menus/view-menu.ts`)

This file constructs the list of menu items displayed in the main editor view menu, managing state transitions for view modes, aspect ratios, and gizmo/transform settings.

## Look here to
- How do I add a new view mode option (e.g., 'orthographic') to the main menu?
- Where is the logic to toggle fullscreen mode from the view menu?
- How are the available gizmo modes and transform spaces defined and exposed in the menu?
- How can I customize the labels or shortcuts for the view menu items?

## Not here
- The definition of the view modes ('scene', 'ui', 'game'): managed by the editor service ([editor/core/editor.service.md](/editor/core/editor.service.md)).
- The definition of available aspect ratios: defined in [editor/viewport/camera/game-view.ts](/editor/viewport/camera/game-view.md).
- The structure of the menu item itself: defined in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).

## How it works
### Generating the main view menu items
1. `ViewMenu.items()` is called to generate the menu array.
2. It retrieves the current view mode using `this.editor.viewMode()`.
3. It constructs radio buttons for 'scene', 'ui', and 'game' views, setting `checked` based on the current mode and executing `this.editor.setViewMode()` on click.
4. It conditionally adds the 'view-2d' option, which is disabled if the current mode is not 'scene', and toggles the 2D viewport state via `this.editor.setViewport2D()`.
5. It includes the 'tool' submenu, which is disabled unless the current mode is 'scene', and calls `this.tools()` to populate its children.
6. It maps over `GAME_ASPECTS` to create menu items for changing the game aspect ratio, calling `this.editor.setGameAspect(a.id)` on selection.
7. It appends toggles from `this.panels.toggles()`.
8. Finally, it adds the 'viewport-only' option, which checks `this.host.host?.isFullScreen` and calls `this.host.host?.toggleFullscreen()` on selection.

### Generating the tool submenu items
1. `ViewMenu.tools()` is called to generate the submenu items.
2. It reads the current `GizmoMode` and `TransformSpace` from `this.editor`.
3. It uses helper functions (`gizmo` and `axes`) to create menu nodes for Translate, Rotate, and Scale gizmos, setting `checked` based on the current mode and executing `this.editor.setGizmoMode()` or `this.editor.setTransformSpace()` on selection.
4. It includes specific entries for Local and World transform spaces.

## Changing it
### Adding a new view mode
1. Add a new entry object to the array returned by `ViewMenu.items()` for the desired view mode.
2. Ensure the new mode is correctly handled by `this.editor.viewMode()` and `this.editor.setViewMode()`.
3. Update the corresponding translation key in the i18n configuration if necessary.

### Modifying gizmo shortcuts
1. Locate the `gizmo` helper function inside `ViewMenu.tools()`.
2. Change the hardcoded shortcut string (e.g., '1', '2', '3') for the desired `GizmoMode`.
3. If the shortcut is tied to a specific keybinding system, ensure the binding is updated in the relevant configuration file.

## Contracts & pitfalls
- The 'tool' submenu is only available when the editor is in 'scene' mode; attempting to access it otherwise results in a disabled menu item.
- The 'view-2d' option is only functional when the editor is in 'scene' mode.
- The `this.host.host` property must exist (i.e., the host must be initialized) for the fullscreen toggle to function correctly.
- The menu items rely on the current state retrieved from `EditorService` and `PanelsService` to determine their `checked` status and execution logic.

## Configuration
No configuration.
