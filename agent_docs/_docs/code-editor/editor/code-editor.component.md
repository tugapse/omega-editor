## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **CodeWorkspaceComponent** | [src/code-editor/editor/code-editor.component.ts](/src/code-editor/editor/code-editor.component.ts) |

This component is the primary UI controller for the integrated code editor environment within the application. Its main responsibility is managing the entire lifecycle of a coding session, including loading project structures, rendering code in the Monaco editor, handling file operations (create, delete, save), and managing multiple open tabs. It orchestrates interactions between the asset code services, the compiler, and the editor state.

Architecturally, `CodeWorkspaceComponent` acts as a high-level view controller. It consumes state from [EditorStateService](/src/editor/services/editor-state.service.md) to determine the active project. It utilizes [AssetCodeService](/src/code-editor/asset-code.service.md) to fetch project data, [BrowserCompilerService](/src/code-editor/browser-compiler.service.md) to perform type-checking and bundling, and [MonacoService](/src/code-editor/monaco.service.md) to manage the editor instances and models.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EditorTab` | Interface | Defines the structure for a single open editor tab, containing file metadata, dirty status, and the associated Monaco model. |
| `ToastMessage` | Interface | Defines the structure for transient notification messages displayed to the user. |
| `CodeWorkspaceComponent` | Class | The main component managing the code editing interface. |
| `onGlobalContextMenu` | Method | Handles the global context menu event, preventing default browser behavior. |
| `closeContextMenu` | Method | Closes the context menu when the user clicks anywhere on the document. |
| `unloadNotification` | Method | Intercepts the window's beforeunload event to prompt the user if there are unsaved changes. |
| `triggerGoBack` | Method | Navigates the user back to the home view, prompting confirmation if unsaved changes exist. |
| `openContextMenu` | Method | Opens the context menu at specified coordinates for a given `WorkspaceNode`. |
| `triggerCreateFileAtRoot` | Method | Prompts the user to create a new script file at the root level of the project. |
| `triggerCreateFileInFolder` | Method | Prompts the user to create a new script file within the context of a selected folder node. |
| `triggerDeleteNode` | Method | Handles the deletion of a script or a directory structure, requiring user confirmation. |
| `triggerDeleteNodeFromMenu` | Method | Triggers the deletion of the currently selected context menu node. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by observing changes in the active project via `effect`. Upon project activation, it loads the workspace tree and initializes the Monaco editor. Tab management involves creating new tabs by generating a Monaco model for the file content and setting up a content change listener to track `isDirty` status. Saving triggers a loop over all dirty tabs, calling `codeService.saveScript`. Compilation involves two phases: first, using `monacoService.typeErrors` for static type checking, and second, using `compiler.bundle` to perform bundling and generating the final output, which is then published via `codeService.publishBundle`.
- **Side Effects:** The component heavily interacts with external systems: it makes network calls via [AssetCodeService](/src/code-editor/asset-code.service.md) to load/save scripts and workspace data. It mutates the global state managed by [EditorStateService](/src/editor/services/editor-state.service.md). It interacts with the browser's DOM via `ElementRef` for Monaco initialization and uses `window.confirm` and `prompt` for user interaction prompts.
- **Error Handling:** Errors during script loading or saving result in a toast notification and logging to the console. Compilation errors are caught, setting `compileStatus` to "error" and displaying detailed error messages via toast or Monaco markers. The `unloadNotification` handler prevents page exit if `hasUnsavedChanges()` is true.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common`, `rxjs`.
- **Internal:** [Icon](/src/app/components/icon/icon.md), [AssetCodeService](/src/code-editor/asset-code.service.md), [ScriptFile](/src/code-editor/asset-code.models.md), [WorkspaceNode](/src/code-editor/asset-code.models.md), [BrowserCompilerService](/src/code-editor/browser-compiler.service.md), [EntryScript](/src/code-editor/script-workspace.ts), [ScriptsDir](/src/code-editor/script-workspace.ts), [buildWorkspaceTree](/src/code-editor/script-workspace.ts), [classNameFor](/src/code-editor/script-workspace.ts), [normalizeScriptPath](/src/code-editor/script-workspace.ts), [scriptTemplate](/src/code-editor/script-templates.ts), [EditorStateService](/src/editor/services/editor-state.service.md), [LoadingService](/src/app/services/loading.service.md), [ActivatedRoute](/src/router/activated-route.md), [Router](/src/router/router.md), [MonacoService](/src/code-editor/monaco.service.md), [WorkspaceComponent](/src/editor/components/workspace/workspace.md).