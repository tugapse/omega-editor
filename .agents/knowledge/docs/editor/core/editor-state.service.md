# EditorStateService (`src/editor/core/editor-state.service.ts`)

This service manages the global state of the editor application, tracking the active project, selected assets, open files, and the current view mode.

## Look here to
- How do I programmatically switch the central panel view to 'code' or 'prop'?
- Where is the state updated when a relief recipe needs to be opened in the terrain inspector?
- How can I update the list of files currently open in the workspace?
- What controls the 'isDirty' status of the editor state?
- How do I set the currently active project for the entire editor session?

## Not here
- The definition of an asset: found in [editor/assets/asset.interface.md](/editor/assets/asset.interface.md).
- The definition of a project: found in [editor/core/project.interface.md](/editor/core/project.interface.md).

## How it works
### Setting the Central View
1. Call `setCentralView(view)` to update the `centralView` signal to one of 'canvas', 'assets', 'code', or 'prop'.

### Opening a Relief Recipe
1. Call `openRelief(id, path)` which sets `requestedRelief` and forces `centralView` to 'canvas'.

### Opening a Prop
1. Call `openProp(id, path)` which sets `requestedProp` and forces `centralView` to 'prop'.

### Opening a Script
1. Call `openScript(scriptPath)` which sets `requestedScript` and forces `centralView` to 'code'.

### Managing Opened Files
1. To replace all open files: Call `setOpenedFiles(files)` to overwrite the `openedFiles` signal.
2. To add a file: Call `addOpenedFile(file)`, which only proceeds if `file.type` is not 'folder'.
3. To remove a file: Call `removeOpenedFile(file)`, which updates the list and resets `selectedAsset` if the removed file was the active selection.

## Changing it
### Changing the default view
1. Modify the initial value passed to `centralView` signal in `EditorStateService`.
2. Ensure any component relying on the default view is updated to reflect the change.

### Implementing a new view type
1. Update the `CentralView` type definition in `EditorStateService`.
2. Update the logic in `setCentralView` to handle the new view type.
3. Update all consuming components to handle the new view state.

## Contracts & pitfalls
- `addOpenedFile` ignores any asset passed where `file.type` is 'folder'.
- `removeOpenedFile` automatically updates `selectedAsset` to the first item in `openedFiles` if the removed item was selected.
- The `requestedScript` is cleared implicitly by the consuming code when the script is opened, as per its description.
- The `footerTab` starts as `null` and relies on external logic to set it.

## Configuration
No configuration.
