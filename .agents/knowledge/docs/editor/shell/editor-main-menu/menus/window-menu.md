# WindowMenu (`src/editor/shell/editor-main-menu/menus/window-menu.ts`)

This class is responsible for defining the list of actions available under the "Window" menu in the editor's main interface.

## Look here to
- How do I add a new item to the Window menu?
- Where is the logic to open the Project Sound Window?
- How can I modify the condition that disables the "Close All" menu item?
- Which services are used to determine the available menu actions?

## Not here
- The definition of a menu item structure: defined in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The implementation details of showing panels: handled by [editor/shell/editor-main-menu/menus/panels.service.md](/editor/shell/editor-main-menu/menus/panels.service.md).
- The logic for setting the central view: handled by [editor/core/editor-state.service.md](/editor/core/editor-state.service.md).

## How it works
### Generating Window Menu Items
1. The `items()` method is called to generate the menu structure.
2. It constructs an array of `MenuNode` objects, each representing a menu option.
3. For actions like showing assets or console, it calls methods on the injected `PanelsService`.
4. For opening specific windows (e.g., `ProjectSoundWindow`), it calls static open methods on the respective window classes, passing the `WindowService` instance.
5. The "Close All" item is conditionally disabled based on `this.windows.count`.

## Changing it
### Adding a new menu item
1. Add a new object to the array returned by `items()`.
2. Provide a unique `id`, a label using `tr('menu.new_item_key')`, and an `icon`.
3. Define the `run` function to execute the desired action, potentially calling methods on `this.panels`, `this.state`, or static methods on other window components.

## Contracts & pitfalls
- The `disabled` property for the 'close-all' item relies strictly on `this.windows.count` being truthy/falsy.
- Menu actions rely on the correct initialization and availability of injected services (`WindowService`, `PanelsService`, `EditorStateService`).
- The `run` functions must correctly handle the context provided by the injected services.

## Configuration
No configuration.
