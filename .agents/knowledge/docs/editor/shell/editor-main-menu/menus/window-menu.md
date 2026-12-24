# WindowMenu (`src/editor/shell/editor-main-menu/menus/window-menu.ts`)

This class is responsible for defining the structure and actions available in the main application window menu, providing access points to various editor features like panels, code navigation, and settings.

## Look here to
- How do I add a new entry to the main window menu (e.g., for a new panel)?
- Where is the logic to open the Code Workspace component from the menu?
- How can I modify the behavior when clicking the 'Close All' menu item?
- Which services are responsible for managing windows and pop-out elements that appear in this menu?

## Not here
- The definition of a menu item structure: defined in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The implementation details of showing specific panels: handled by [editor/shell/panels.service.md](/editor/shell/panels.service.md).
- The logic for opening a specific window type: handled by [editor/shell/window/window.service.md](/editor/shell/window/window.service.md).

## How it works
### Generating Menu Items
1. The `items()` method is called to retrieve the menu structure.
2. It constructs an array of `MenuNode` objects, where each object specifies an `id`, `label` (localized via `tr`), and a `run` function containing the action logic.
3. Actions trigger calls to injected services:
    - Panel actions call methods on `PanelsService` (e.g., `this.panels.showAssets()`).
    - Code navigation calls `this.code.open()`.
    - Window opening calls `CodeWorkspaceComponent.openWindow()` or `this.windows.openOnce()`.
    - Settings navigation calls `this.settings.open('settingKey')`.
    - Closing all windows calls `this.contents.closeAll()`.

## Changing it
### Adding a new menu item for a custom action
1. Define the desired action logic, potentially calling a method on an injected service.
2. Add a new object to the array returned by `items()` in `WindowMenu`.
3. Ensure the `id` and `label` use correct localization keys from `tr()`.

### Modifying the 'Close All' menu item behavior
1. Locate the entry with `id: 'close-all'` in the `items()` method.
2. Adjust the `run` function or the `disabled` condition, which relies on `this.windows.count`.

## Contracts & pitfalls
- The `run` function for each menu item must execute successfully or handle its own errors, as the menu system does not appear to wrap these calls in global try/catch blocks.
- The `disabled` property for 'close-all' relies on `this.windows.count` being accurate from `WindowService`.
- The `CodeWorkspaceComponent.openWindow` call requires valid instances of `WindowService` and `PopOutService` to be passed.

## Configuration
No configuration.
