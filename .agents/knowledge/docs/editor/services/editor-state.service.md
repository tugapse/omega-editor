# EditorStateService (`src/editor/services/editor-state.service.ts`)

This service manages the global state of the editor application, including the active project, selected assets, and current view modes.

## Look here to
- How do I programmatically open a specific script file in the code editor?
- Where is the current state of the active project stored?
- How can I update the list of files currently open in the editor?
- What controls the main view displayed in the editor (canvas, assets, or code)?
- How is the 'isDirty' status of the editor tracked?

## Not here
- Project definition structure: defined in `../interfaces/project.interface`.
- Asset definition structure: defined in `../interfaces/asset.interface`.

## How it works
### Setting the Code Editor View
1. Call `openScript(scriptPath: string)` to set the `requestedScript` signal to the provided path.
2. Simultaneously, set the `centralView` signal to `'code'`.

### Updating Opened Files
1. To add a file, call `addOpenedFile(file: IAsset)`. This skips the addition if the file type is `'folder'`.
2. To remove a file, call `removeOpenedFile(file: IAsset)`. This updates the `openedFiles` list and, if the removed file was the selected asset, it sets the `selectedAsset` to the first file remaining in `openedFiles` or `null`.

## Changing it
### Changing the default view mode
1. Modify the initial value of the `centralView` signal in `EditorStateService`.
2. If the change requires a different initial state, update the logic within `openScript` or `setCentralView` if they are called during initialization.

### Implementing file selection logic
1. Modify `removeOpenedFile(file: IAsset)` to change how the fallback asset is selected when a file is removed.
2. Ensure that any component relying on `selectedAsset` is aware of the potential null state after removal.

## Contracts & pitfalls
- The `requestedScript` signal is cleared implicitly by the system when the script is opened, as per its description.
- `addOpenedFile` explicitly ignores assets where `file.type === 'folder'`.
- `removeOpenedFile` relies on `this.openedFiles()[0]` being a valid `IAsset` if the selected asset is removed.

## Configuration
No configuration.
