## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorStateService | /editor/services/editor-state.service.ts |

This component serves as the centralized state management service for the editor application. Its primary responsibility is to hold and manage the current state of the editor environment, including the active project, selected assets, list of opened files, and the current view mode. It provides reactive signals to allow various parts of the application to observe and react to changes in the editor's status.

This service acts as a core state container within the application architecture. It decouples the UI components from direct state manipulation by providing controlled methods to update the state, such as [EditorStateService.setActiveProject](/editor/services/editor-state.service.md) or [EditorStateService.setCentralView](/editor/services/editor-state.service.md). It is crucial for maintaining a consistent view across disparate parts of the editor interface.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `activeProject` | Signal<IProject \| null> | Holds the currently active project object. |
| `selectedAsset` | Signal<IAsset \| null> | Holds the currently selected asset within the editor. |
| `openedFiles` | Signal<IAsset[]> | An array holding all assets currently open in the editor. |
| `isDirty` | Signal<boolean> | Indicates whether the current state has unsaved changes. |
| `centralView` | Signal<'canvas' \| 'assets' \| 'code'> | Determines which primary view is currently displayed in the central panel. |
| `footerTab` | Signal<'console' \| 'assets' \| null> | Represents the selected tab in the bottom panel. |
| `requestedScript` | Signal<string \| null> | Stores the path of a script requested to be opened in the code editor. |
| `openScript(scriptPath: string): void` | Function | Sets the `requestedScript` and changes the `centralView` to 'code' to display the specified script path. |
| `setCentralView(view: 'canvas' \| 'assets' \| 'code'): void` | Function | Updates the `centralView` signal to the specified view type. |
| `setActiveProject(project: IProject \| null): void` | Function | Sets or clears the currently active project. |
| `setSelectedAsset(asset: IAsset \| null): void` | Function | Sets or clears the currently selected asset. |
| `setOpenedFiles(files: IAsset[]): void` | Function | Replaces the entire list of opened files with the provided array. |
| `addOpenedFile(file: IAsset): void` | Function | Adds a new asset to the list of opened files, ignoring folder types. |
| `removeOpenedFile(file: IAsset): void` | Function | Removes a file by ID from the opened files list and updates the selected asset if the removed file was selected. |
| `setDirty(isDirty: boolean): void` | Function | Updates the dirty state flag of the editor. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service manages state transitions using Angular Signals. Methods like `addOpenedFile` use `update` to ensure atomic array modifications, while `removeOpenedFile` includes logic to automatically select the next available file upon removal.
- **Side Effects:** None. The service manages internal application state via signals and does not interact with external systems like the network or filesystem.
- **Error Handling:** No explicit exception handling is present; state updates rely on the integrity of the passed `IProject` and `IAsset` objects.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [../interfaces/project.interface](/editor/services/editor-state.service.md) (Note: This link points to the service itself as per manifest constraints, but conceptually refers to the interface definition).
- **Internal:** [../interfaces/asset.interface](/editor/services/editor-state.service.md) (Note: This link points to the service itself as per manifest constraints, but conceptually refers to the interface definition).
