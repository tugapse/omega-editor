# FileMenu (`src/editor/shell/editor-main-menu/menus/file-menu.ts`)

This class constructs the menu structure for the main editor menu, providing actions related to file management, project navigation, and application control.

## Look here to
- How do I modify the available options when saving a file (scene vs. prefab)?
- Where is the logic to generate the list of scenes available for opening?
- How do I add a new type of asset creation option under 'New'?
- What triggers the game build process from the main menu?
- How is the current active scene determined for menu state?

## Not here
- The definition of a `MenuNode` structure: see [editor/shell/context-menu/context-menu.model.md](/editor/shell/context-menu/context-menu.model.md).
- The implementation details of opening a file: handled by [editor/assets/explorer/assets-explorer.service.md](/editor/assets/explorer/assets-explorer.service.md).
- The logic for exiting or switching projects: handled by [editor/core/editor-exit.service.md](/editor/core/editor-exit.service.md).

## How it works
### Generating the main menu items
1. `FileMenu.items()` is called to generate the menu structure.
2. It checks if the active prefab type is present to determine the label for the 'save' option.
3. It calls `this.scenes()` to populate the 'open-scene' children.
4. It constructs the array of menu items, including actions like `upload()`, `builds.open()`, and `exit.toProject()`.

### Generating new asset creation items
1. `FileMenu.newItems()` is called to build the 'New' submenu.
2. It uses the `make` helper to create standard asset creation nodes (scene, script, folder).
3. It constructs a nested submenu for detail properties (tree, grass, stone, rock) using `this.explorer.newProp()`.

### Generating scene list
1. `FileMenu.scenes()` retrieves all files of type 'scene' using `this.explorer.files()`.
2. It maps these files to names using `GameAssets.scenes()` to resolve IDs to human-readable names.
3. It checks `this.state.activeProject()?.scene` to determine which scene is checked (`checked: true`).
4. It returns a sorted list of `MenuNode` objects, where the `run` action opens the scene unless it is already active.

### Determining the currently open file
1. `FileMenu.openFile()` retrieves the active scene ID from `this.state.activeProject()?.scene`.
2. If an ID exists, it uses `this.explorer.findFile(id)` to return the corresponding `FileEntry`.

## Changing it
### Adding a new top-level menu action
1. Add a new object to the array returned by `FileMenu.items()`.
2. Define the `id`, `label`, `icon`, and the `run` function (which should call an appropriate service method).
3. Ensure the necessary service is injected into `FileMenu` if the action requires it.

### Modifying asset creation options
1. Modify the `newItems()` method.
2. Use the `make` helper to define a new asset type, providing its label, icon, and the corresponding call to `this.explorer.new[AssetType]()`.
3. If the new asset is a property, add it to the nested structure within `new-detail`.

## Contracts & pitfalls
- The 'save' option is disabled if `this.host.host` is null or if `this.host.host.playing` is true.
- The 'open-scene' option is disabled if `this.explorer.files()` returns no files of type 'scene'.
- The `run` function for scene opening (`this.explorer.openScene(file)`) will execute `undefined` if the scene is already active (`file.id === openId`).
- The `upload()` method relies on `this.panels.showAssets()` being called to display the asset view before the upload action is triggered via `this.explorer.uploadAsked.set(true)`.

## Configuration
No configuration.
