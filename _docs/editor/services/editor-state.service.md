## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EditorStateService** | [src/editor/services/editor-state.service.ts](/src/editor/services/editor-state.service.ts) |

This service is responsible for maintaining the global, reactive state of the editor application. It centralizes critical information such as the currently active project, the selected asset within the editor, the list of open files, and the current view mode of the main editor panel. By using Angular signals, it provides a reactive mechanism for various parts of the application to observe and react to changes in the editor's state.

This component functions as a centralized state management service within the application's architecture. It acts as a singleton provider, allowing any part of the UI or business logic to access and modify the application's core state, such as updating the [IProject](/src/editor/interfaces/project.interface.ts) or managing the lifecycle of [IAsset](/src/editor/interfaces/asset.interface.ts) instances.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `activeProject` | Signal<IProject \| null> | Holds the currently loaded project instance. |
| `selectedAsset` | Signal<IAsset \| null> | Holds the asset currently selected by the user. |
| `openedFiles` | Signal<IAsset[]> | An array containing all assets currently open in the editor. |
| `isDirty` | Signal<boolean> | Indicates whether any unsaved changes exist in the current state. |
| `centralView` | Signal<'canvas' \| 'assets' \| 'code'> | Defines which primary view is currently displayed in the central editor area. |
| `footerTab` | Signal<'console' \| 'assets' \| null> | Defines the active tab in the bottom panel. |
| `requestedScript` | Signal<string \| null> | Stores a script path requested to be opened in the code editor. |
| `openScript(scriptPath: string): void` | Method | Sets the `requestedScript` and switches the `centralView` to 'code' to open the specified script path. |
| `setCentralView(view: 'canvas' \| 'assets' \| 'code'): void` | Method | Programmatically sets the view displayed in the central editor area. |
| `setActiveProject(project: IProject \| null): void` | Method | Sets the active project for the editor session. |
| `setSelectedAsset(asset: IAsset \| null): void` | Method | Sets the currently selected asset. |
| `setOpenedFiles(files: IAsset[]): void` | Method | Replaces the entire list of currently opened files. |
| `addOpenedFile(file: IAsset): void` | Method | Adds a new asset to the list of opened files, ignoring folder types. |
| `removeOpenedFile(file: IAsset): void` | Method | Removes an asset from the opened files list and updates the selected asset if the removed file was selected. |
| `setDirty(isDirty: boolean): void` | Method | Updates the dirty state flag of the editor. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service manages state transitions via setter methods that update internal Angular signals. File management involves filtering and appending to the `openedFiles` signal. The `removeOpenedFile` method includes logic to automatically select the next available file upon removal if the removed file was the active selection.
- **Side Effects:** None. The service manages in-memory state via Angular signals and does not interact with the network, filesystem, or external processes.
- **Error Handling:** None. The `addOpenedFile` method explicitly guards against adding items of type 'folder'.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [../interfaces/project.interface](/src/editor/interfaces/project.interface.ts), [../interfaces/asset.interface](/src/editor/interfaces/asset.interface.ts)