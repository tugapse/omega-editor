# HelpMenu (`src/editor/shell/editor-main-menu/menus/help-menu.ts`)

This file defines the structure and available items for the main help menu in the editor shell, providing access to various guides, documentation, and knowledge bases.

## Look here to
- define or modify the options available in the main help menu
- change which services or windows are launched when selecting 'Editor Guide'
- update the version displayed for the engine version menu item
- control the visibility or functionality of the 'engine-version' menu item

## Not here
- the implementation details of the Editor Guide service ([editor/help/editor-guide.service.md]).
- how the window service manages open windows ([editor/shell/window/window.service.md]).
- the structure of the menu items themselves ([editor/shell/context-menu/context-menu.model.md]).

## How it works
### Generating Menu Items
1. The `HelpMenu` class is instantiated and injects `WindowService` and `EditorGuide`.
2. The `items()` method is called to generate the menu structure.
3. It constructs an array of `MenuNode` objects, each mapping a menu ID (e.g., 'guide', 'engine-guide') to a label (translated via `tr`), an icon, and a `run` function.
4. The `run` functions execute specific logic: calling `this.guide.open()` for the editor guide, or calling static `open()` methods on specific window components (e.g., `EngineGuideWindow.open(this.windows)`).
5. The menu item for 'engine-version' is explicitly disabled (`disabled: true`).

## Changing it
### Adding a new help menu option
1. Add a new entry object to the array returned by `items()` in `HelpMenu`.
2. Define the necessary `run` function, which may involve calling a new service or window component.
3. Ensure the corresponding translation key is available in the localization files managed by `scoped('editor.editor_main_menu')`.

## Contracts & pitfalls
- The `run` functions must correctly handle the `WindowService` instance passed to window opening methods.
- The `engine-version` item is hardcoded as disabled and relies on the `VERSIONS.engine` constant from [app/versions.md].
- The menu labels rely on the translation scope defined by `tr = scoped('editor.editor_main_menu')`.

## Configuration
No configuration.
