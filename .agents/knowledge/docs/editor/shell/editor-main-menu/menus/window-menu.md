# WindowMenu (`src/editor/shell/editor-main-menu/menus/window-menu.ts`)

This class is responsible for defining the list of available menu items displayed in the editor's main window menu, routing actions to various editor services and components.

## Look here to
- How do I add a new item to the main window menu?
- Where is the logic to open the Asset Explorer panel?
- Which service handles opening the Code Workspace window?
- How can I modify the condition for disabling the "Close All" menu item?
- Where is the definition for the Sound Mixer menu item action?

## Not here
- The structure of a menu item definition: defined in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The implementation details of opening a specific window: handled by [editor/shell/window/window.service.md](/editor/shell/window/window.service.md) or [editor/shell/pop-out/pop-out.service.md](/editor/shell/pop-out/pop-out.service.md).
- The translation keys used for menu labels: defined in [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Generating Menu Items
1. The `items()` method is called to retrieve the menu structure.
2. It constructs an array of `MenuNode` objects, where each object defines an action (`run: () => ...`) or a state (`disabled: ...`).
3. Actions execute by calling methods on injected services (e.g., `this.panels.showAssets()`) or static methods on external components (e.g., `PackageLibraryWindow.open(this.windows)`).
4. The "Close All" item is conditionally disabled based on `this.windows.count`.

### Opening Code Workspace Window
1. The menu item for code window is selected.
2. The `run` function calls `CodeWorkspaceComponent.openWindow(this.windows, this.popOut)`, passing the current window service and pop-out service instances.

## Changing it
### Adding a new menu item
1. Define the new menu item object, including its `id`, `label` (using `tr()`), `icon`, and the `run` function logic.
2. Insert the new object into the array returned by the `items()` method.
3. Ensure the `run` function correctly calls the necessary service or component method.

### Modifying the Sound Mixer entry
1. Locate the item with `id: 'mixer'` in the `items()` array.
2. Adjust the `run` function to change the parameters passed to `this.windows.openOnce()`, specifically the `component`, `kind`, or `title`.

## Contracts & pitfalls
- The `run` functions must execute without throwing unhandled exceptions, as they are invoked directly by the menu system.
- The `disabled` property for 'close-all' relies entirely on the accurate state provided by `this.windows.count`.
- Menu item labels depend on the availability and correct structure of translations provided by `scoped('editor.editor_main_menu')`.

## Configuration
No configuration.
