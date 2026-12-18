# EditorMainMenu (`src/editor/shell/editor-main-menu/editor-main-menu.ts`)

This file is responsible for assembling and managing the primary menu bar structure for the editor shell, coordinating various specialized menus like File, Edit, and View.

## Look here to
- How to modify the list of top-level menus displayed in the editor bar?
- Where is the initialization logic for editor shortcuts started?
- How to change the label displayed for the entire menu bar?
- Which specific menu components are included in the main menu bar?

## Not here
- The implementation details of individual menus (e.g., what items are in the File menu): see [FileMenu](/editor/shell/editor-main-menu/menus/file-menu.md).
- The logic for managing keyboard shortcuts: see [EditorShortcutsService](/editor/shell/shortcuts-window/editor-shortcuts.service.md).
- The translation keys used for menu labels: see [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initialization and Lifecycle
1. The `EditorMainMenu` component initializes by injecting `EditorShortcutsService`.
2. In `ngOnInit`, `this.shortcuts.start()` is called to activate the editor shortcuts.
3. In `ngOnDestroy`, `this.shortcuts.stop()` is called to deactivate the editor shortcuts.
4. The component renders the `<editor-menu-bar>` template, passing the constructed `menus` array and the translated `label`.

### Menu Construction
1. The `menus` array is constructed by calling the static `EditorMainMenu.menu` helper function for each category (File, Edit, Entity, etc.).
2. `EditorMainMenu.menu` creates a `BarMenu` object, using the provided ID, translated label, and a function that calls the `items()` method of the injected menu component instance.

## Changing it
### Adding a new top-level menu category
1. Define the new menu component (e.g., `NewMenu`) in `./menus/`.
2. Inject the new menu component into `EditorMainMenu`.
3. Add a new entry to the `readonly menus` array in `EditorMainMenu`, using `EditorMainMenu.menu('new_id', tr('menu.new'), inject(NewMenu))`.

## Contracts & pitfalls
- The `menus` array must contain valid `BarMenu` objects whose `items()` function returns the expected structure for the `<editor-menu-bar>`.
- The `EditorShortcutsService` must correctly handle starting and stopping its listeners when the component mounts and unmounts.
- The `ChangeDetectionStrategy.OnPush` requires that any changes to the `menus` array or `label` must trigger change detection manually if they occur outside of Angular's standard input binding lifecycle.

## Configuration
No configuration.
