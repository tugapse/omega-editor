# EditorMainMenu (`editor/shell/editor-main-menu/editor-main-menu.ts`)

This component is responsible for assembling and displaying the main menu bar of the editor, coordinating the various sub-menus and managing global shortcut services.

## Look here to
- How to add a new top-level menu item (e.g., a new menu like "Tools")
- Where to hook into the initialization of the main menu bar components
- How to ensure global shortcuts are started and stopped correctly during component lifecycle
- What the structure of the `BarMenu` object requires for a menu item

## Not here
- The implementation details of individual menus (e.g., what items are in the "File" menu) are in files like [FileMenu](/editor/shell/editor-main-menu/menus/file-menu.md).
- The logic for handling keyboard shortcuts is in [EditorShortcutsService](/editor/shell/shortcuts-window/editor-shortcuts.service.md) and [PlayShortcutsService](/editor/shell/shortcuts-window/play-shortcuts.service.md).
- Internationalization strings are managed via [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Component Initialization Flow
1. The `EditorMainMenu` component initializes by injecting `EditorShortcutsService` and `PlayShortcutsService`.
2. In `ngOnInit`, `this.shortcuts.start()` is called to activate editor shortcuts, and `this.playShortcuts.start()` is called to activate play shortcuts.
3. The component renders using the `<editor-menu-bar>` template, passing the `menus` array and the translated `label`.
4. In `ngOnDestroy`, `this.shortcuts.stop()` and `this.playShortcuts.stop()` are called to clean up the services.

### Menu Assembly Flow
1. The `readonly menus` array is constructed by calling the static `EditorMainMenu.menu` method for each category (File, Edit, Entity, etc.).
2. `EditorMainMenu.menu` constructs a `BarMenu` object, using the provided ID, translated label, and a function that calls the `items()` method on the injected menu source (e.g., `FileMenu`).

## Changing it
### Adding a new top-level menu
1. Define a new menu component (e.g., `NewMenu`) in `./menus/`.
2. Import the new menu component into `editor-main-menu.ts`.
3. Add a new entry to the `readonly menus` array, using `EditorMainMenu.menu('new', tr('menu.new'), inject(NewMenu))`.

## Contracts & pitfalls
- The `menus` array must contain valid `BarMenu` objects where the `items` property is a function that returns the menu items structure expected by `MenuBar`.
- The lifecycle methods (`ngOnInit`, `ngOnDestroy`) must be implemented to ensure `EditorShortcutsService` and `PlayShortcutsService` are started and stopped, respectively.
- The `BarMenu` structure relies on the `items` property being a function that executes the menu source's `items()` method upon rendering.

## Configuration
No configuration.
