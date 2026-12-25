# EditorStateService (`src/editor/core/editor-state.service.ts`)

This service manages the entire global state of the editor application, tracking the active project, selected assets, open files, and the current view state within the editor interface.

## Look here to
- How do I change the primary view shown in the central panel (e.g., from 'canvas' to 'code')?
- Where do I update the list of files currently open in the workspace?
- How is the selection of an asset managed when files are added or removed?
- How can I signal that the editor state has unsaved changes?
- How do I trigger the opening of a specific relief recipe in the terrain inspector?
- How do I direct the UI to open the Prop Creator with a specific prop?

## Not here
- The definition of an asset structure: found in [editor/assets/asset.interface.md](/editor/assets/asset.interface.md).
- The definition of a project structure: found in [editor/core/project.interface.md](/editor/core/project.interface.md).

## How it works
### Setting the Central View
1. Call `setCentralView(view)` to update the `centralView` signal to one of 'canvas', 'assets', 'code', or 'prop'.

### Opening a Relief Recipe
1. Call `openRelief(id, path)` which sets the `requestedRelief` signal to `{ id, path }`.
2. This action simultaneously sets `centralView` to 'canvas'.

### Opening a Prop
1. Call `openProp(id, path)` which sets the `requestedProp` signal to `{ id, path }`.
2. This action simultaneously sets `centralView` to 'prop'.

### Managing Opened Files
1. To replace all open files, call `setOpenedFiles(files)` which overwrites the `openedFiles` signal.
2. To add a single file, call `addOpenedFile(file)`, which appends the file to `openedFiles` unless the file type is 'folder'.
3. To remove a file, call `removeOpenedFile(file)`, which filters the file out of `openedFiles`. If the removed file was the `selectedAsset`, the selection is updated to the first remaining opened file or null.

## Changing it
### Changing the default view upon opening a relief recipe
1. Modify `openRelief(id, path)` to change the hardcoded `this.centralView.set('canvas')` call to the desired view.

### Implementing a custom file addition logic
1. Modify `addOpenedFile(file)` to change the condition `if (file.type === 'folder') return;` to allow folder addition or implement different logic.

### Changing the initial state of the editor
1. Modify the initial value of `centralView` in the class declaration from `'canvas'` to a different `CentralView` member.

## Contracts & pitfalls
- `addOpenedFile` ignores any asset where `file.type` is 'folder'.
- `removeOpenedFile` automatically updates `selectedAsset` if the removed file matches the current selection.
- `openRelief` and `openProp` both force `centralView` to 'canvas' or 'prop' respectively, overriding any previous view setting.

## Configuration
No configuration.
