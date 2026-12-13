# EditorMainMenu (`src/editor/components/editor-main-menu/editor-main-menu.ts`)

This component constructs and manages the primary application menu structure, handling user interactions to toggle UI panels, open configuration windows, and trigger state changes within the editor.

## Look here to
- How to trigger the opening of the Sound Mixer window?
- Where is the logic to toggle the visibility of the leftSidebar or rightSidebar?
- How to programmatically switch the main view to the code editor?
- What actions are taken when the 'undo' or 'redo' menu items are clicked?
- How are panel visibility changes persisted after interaction?

## Not here
- The definition of the `MenuItem` structure: defined in `../menu-item/menu-item.ts`.
- The implementation of the `SceneTreeMenuService` actions: located in `../scene-tree/scene-tree-menu.service.ts`.
- The actual rendering of the menu items: handled by the template referenced in `./editor-main-menu.html`.

## How it works
### Initializing Menu Structure
1. The `EditorMainMenu` constructor calls `createMenuItems()`.
2. `createMenuItems()` populates `this.displayItems` by adding predefined top-level items ('edit', 'view') containing sub-menus, and then appends any externally provided `this.items`.

### Handling Menu Item Click
1. The `onMenuItemClick(menuItem: MenuItem)` method is triggered upon user selection.
2. A `switch` statement routes the click based on `menuItem.id`:
    - For 'undo'/'redo', it calls `this.sceneActions.undo()` or `this.sceneActions.redo()`.
    - For panel toggles ('leftSidebar', 'rightSidebar', etc.), it flips the corresponding boolean in `this.editorSettings.settings.workspace` and saves settings.
    - For 'mixer', it calls `this.windowService.open()` with `SoundMixerComponent`.
    - For 'assetExplorer', it calls `showDockedAssetExplorer(...)`.
    - For 'engineStats', it toggles `this.editorSettings.settings.viewport.isEngineStatsVisible` and calls `this.editorSettings.saveSettings()`.
    - For 'settings', it calls `this.windowService.openOnce()` with `SettingsWindow`.
    - For 'codeEditor', it sets the central view state using `this.editorStateService.centralView.set('code')`.
3. After the switch, if `PANEL_ITEMS.includes(menuItem.id)` is true, `this.editorSettings.saveSettings()` is called, followed by a `setTimeout` to execute `this.editorService.requestCanvasResize()`.

## Changing it
### Adding a new top-level menu item
1. Define the new item structure (label, sub-items) using `tr('menu.new_item')`.
2. Add the new item structure to `this.displayItems` within `createMenuItems()`, potentially nesting it under 'view' or creating a new top-level entry.
3. Implement the necessary logic in `onMenuItemClick()` for the new item's ID, utilizing existing services like `this.windowService` or `this.editorStateService`.

### Modifying panel toggle behavior
1. Locate the relevant case in `onMenuItemClick()` (e.g., 'footer').
2. Adjust the logic within the case block to change how `this.editorSettings.settings.workspace.showFooter` is toggled or how the subsequent resize is triggered.
3. Ensure that if the change affects layout, the final check `PANEL_ITEMS.includes(menuItem.id)` correctly triggers `this.editorService.requestCanvasResize()`.

## Contracts & pitfalls
- Panel toggles rely on `this.editorSettings.settings.workspace` structure being present and mutable.
- Toggling `inspectorFloating` has a side effect: if it becomes false, `this.editorsettings.settings.workspace.showRightpanel` is forced to true.
- Panel visibility changes must be followed by `this.editorsettings.saveSettings()` and a delayed call to `this.editorservice.requestCanvasResize()` to ensure UI updates are synchronized.
- The `showDockedAssetExplorer` call requires the current state of `this.editorSettings`, `this.windowService`, `this.editorService`, and `this.editorStateService` to be consistent.

## Configuration
No configuration.
