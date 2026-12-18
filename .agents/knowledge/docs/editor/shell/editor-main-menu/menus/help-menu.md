# HelpMenu (`editor/shell/editor-main-menu/menus/help-menu.ts`)

This file defines the structure and behavior of the help menu within the editor's main menu, providing access to shortcuts and external documentation.

## Look here to
- How to add a new item to the main help menu?
- Where is the logic to open the ShortcutsWindow from the help menu?
- How to change the external URLs for engine or editor documentation?
- What is the mechanism for opening a URL in a new browser tab from this menu?

## Not here
- The structure of a menu item: defined in [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The implementation of opening a window: handled by [editor/shell/window/window.service.md](/editor/shell/window/window.service.md).
- Internationalization strings: managed by [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Generating Menu Items
1. The `items()` method is called to generate the menu structure.
2. It defines a helper function `page(url)` which returns a function that executes `window.open(url, '_blank', 'noopener')` when the menu item is selected.
3. The returned array contains three items: one for shortcuts (which calls `this.windows.openOnce` to open `ShortcutsWindow`), one for engine docs (using `page(DOCS.engine)`), and one for editor docs (using `page(DOCS.editor)`).

## Changing it
### Adding a new documentation link
1. Define the new URL in the `DOCS` constant object within `HelpMenu`.
2. Add a new object to the array returned by `items()`, using the `page(newUrl)` function for its `run` property.
3. Provide a unique `id` and appropriate `label` (using `tr()`) for the new menu item.

### Modifying the Shortcuts Window launch
1. Modify the `run` function for the 'shortcuts' item in `items()`.
2. Change the arguments passed to `this.windows.openOnce` to alter the window's title, component, or footer.

## Contracts & pitfalls
- The `tr` function must be correctly initialized via `scoped('editor.editor_main_menu')` to resolve menu labels correctly.
- The `ShortcutsWindow` must be available for injection/instantiation when `run` is called.
- The `page` helper relies on the global `window` object being available for `window.open`.

## Configuration
No configuration.
