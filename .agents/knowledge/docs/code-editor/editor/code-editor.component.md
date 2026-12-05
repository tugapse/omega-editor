## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| CodeWorkspaceComponent | [src/code-editor/editor/code-editor.component.ts](/src/code-editor/editor/code-editor.component.ts) |

This component is responsible for managing the entire code editing environment within the application, providing a user interface for viewing, editing, and managing multiple script files simultaneously. Its primary responsibility is to integrate the Monaco editor instance, handle file operations (creation, deletion, saving), and manage the state of open tabs.

It functions as the central controller for the code editing feature, orchestrating interactions between the editor state management ([editor/services/editor-state.service.ts](/editor/services/editor-state.service.ts)), file persistence ([AssetCodeService]), compilation services ([BrowserCompilerService]), and the UI components like the workspace viewer ([editor/components/workspace/workspace.ts](/editor/components/workspace/workspace.ts)).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EditorTab` | Interface | Defines the structure for an open editor tab, including file metadata, dirty status, and the associated Monaco model. |
| `ToastMessage` | Interface | Defines the structure for a transient notification message displayed to the user. |
| `CodeWorkspaceComponent` | Class | Manages the lifecycle, state, and functionality of the integrated code editor workspace. |
| `onGlobalContextMenu` | Method | Handles the global context menu event, preventing default browser behavior. |
| `closeContextMenu` | Method | Closes the visible context menu when the document is clicked elsewhere. |
| `unloadNotification` | Method | Intercepts the window's beforeunload event to prompt the user if there are unsaved changes. |
| `openContextMenu` | Method | Opens the context menu at the specified coordinates for a given workspace node. |
| `triggerCreateFileAtRoot` | Method | Prompts the user to create a new script file at the root level of the project. |
| `triggerCreateFileInFolder` | Method | Prompts the user to create a new script file within the context of a selected folder node. |
| `triggerDeleteNode` | Method | Handles the deletion of a selected workspace node or its contained scripts, requiring user confirmation. |
| `triggerDeleteNodeFromMenu` | Method | Triggers the deletion of the currently selected context menu node. |
| `saveCurrentChanges` | Method | Iterates over all dirty tabs, saves their content to the backend, and triggers a full workspace compilation. |
| `calculatePadding` | Method | Calculates the visual padding required for a file path based on its depth in the directory structure. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by listening to changes in the active project via `EditorStateService`. Upon project activation, it loads the entire workspace tree and all associated script contents. It manages tabs by creating Monaco models for each script, linking content changes to a `isDirty` flag. Saving triggers a loop over dirty tabs to persist changes via `AssetCodeService`, followed by a full compilation process using `BrowserCompilerService`.
- **Side Effects:** Interacts heavily with the network via `AssetCodeService` (loading/saving scripts, publishing bundles) and `BrowserCompilerService` (compiling code). It reads/writes to external state managed by `EditorStateService` and displays UI feedback via `LoadingService` and `ToastMessage` signals. It also handles browser events like `contextmenu` and `beforeunload`.
- **Error Handling:** Catches errors during script loading, saving, and compilation, displaying user-friendly error toasts and updating the `compileStatus`. It uses `confirm()` prompts for user-initiated destructive actions (closing dirty tabs, deleting nodes).

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`
- **Internal:** [app/components/icon/icon.ts](/app/components/icon/icon.md), [app/services/loading.service.ts](/app/services/loading.service.md), [editor/components/workspace/workspace.ts](/editor/components/workspace/workspace.md), [editor/services/editor-state.service.ts](/editor/services/editor-state.service.ts)
