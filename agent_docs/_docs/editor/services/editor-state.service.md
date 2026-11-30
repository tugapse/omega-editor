## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorStateService | [src/editor/services/editor-state.service.ts](/src/editor/services/editor-state.service.ts) |

This service is responsible for managing the global state of the editor application. It maintains critical pieces of information such as the currently active project, the selected asset within the editor, the list of files currently open for editing, and the overall dirty status of the workspace. Its primary responsibility is to provide a centralized, observable source of truth for the editor's operational context.

This component functions as a core state management service within the application architecture. It encapsulates mutable state using Angular's `signal` primitive, allowing other parts of the application—such as UI components or other services—to reactively observe changes to the editor's state. It interacts with domain models defined in [../interfaces/project.interface](/src/editor/interfaces/project.interface.md) and [../interfaces/asset.interface](/src/editor/interfaces/asset.interface.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `activeProject` | Signal<IProject \| null> | Observable state holding the currently active project instance. |
| `selectedAsset` | Signal<IAsset \| null> | Observable state holding the asset currently selected by the user. |
| `openedFiles` | Signal<IAsset[]> | Observable state containing an array of assets currently open in the editor. |
| `isDirty` | Signal<boolean> | Observable state indicating whether any unsaved changes exist in the current state. |
| `centralView` | Signal<'canvas' \| 'assets' \| 'code'> | Observable state determining which main view pane is currently displayed. |
| `setCentralView(view: 'canvas' \| 'assets' \| 'code')` | Method | Updates the `centralView` signal to the specified view type. |
| `setActiveProject(project: IProject \| null)` | Method | Sets or clears the currently active project. |
| `setSelectedAsset(asset: IAsset \| null)` | Method | Sets the currently selected asset, potentially triggering view changes or file additions based on the asset type. |
| `setOpenedFiles(files: IAsset[])` | Method | Replaces the entire list of opened files with a new array. |
| `addOpenedFile(file: IAsset)` | Method | Adds a new asset to the list of opened files, provided it is not a folder. |
| `removeOpenedFile(file: IAsset)` | Method | Removes a specified asset from the opened files list and updates the selection if the removed file was selected. |
| `setDirty(isDirty: boolean)` | Method | Updates the dirty status of the editor state. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service manages state transitions via setter methods that utilize Angular signals (`.set()` or `.update()`). Methods like `removeOpenedFile` implement logic to maintain state consistency, such as automatically selecting the next available file when a file is removed.
- **Side Effects:** The service mutates its internal state variables (signals) in response to method calls. It does not interact with the network or filesystem directly.
- **Error Handling:** No explicit exception handling is implemented; state updates proceed based on the input provided.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [../interfaces/project.interface](/src/editor/interfaces/project.interface.md), [../interfaces/asset.interface](/src/editor/interfaces/asset.interface.md)