## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| CodeWorkspaceComponent | [src/code-editor/editor/code-editor.component.ts](/src/code-editor/editor/code-editor.component.ts) |

This component is the primary container for the integrated code editor experience within the application. Its main responsibility is to manage the entire lifecycle of a code editing session, including loading project structures, rendering files in Monaco Editor instances, handling user interactions like saving, compiling, and navigating between tabs, and managing the overall state of the workspace.

It acts as a high-level UI controller for the coding environment. It orchestrates interactions between several specialized services, such as [AssetCodeService](/src/code-editor/editor/asset-code.service.ts) for file persistence, [MonacoService](/src/code-editor/editor/monaco.service.ts) for editor rendering, and [BrowserCompilerService](/src/code-editor/editor/browser-compiler.service.ts) for running type checks and bundling.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| EditorTab | Interface | Defines the structure for a single open tab, containing file metadata, dirty status, and the Monaco model instance. |
| ToastMessage | Interface | Defines the structure for transient notification messages displayed to the user. |
| CodeWorkspaceComponent | Class | Manages the state and behavior of the code editing interface. |
| onGlobalContextMenu | Method | Handles the global context menu event, preventing default browser behavior. |
| closeContextMenu | Method | Hides the visible context menu when the user clicks anywhere else on the document. |
| unloadNotification | Method | Intercepts the window unload event to prompt the user if there are unsaved changes. |
| handleNodeClick | Method | Opens the corresponding script file when a node in the workspace tree is clicked. |
| openContextMenu | Method | Displays the context menu at the specified coordinates for a given workspace node. |
| triggerCreateFileAtRoot | Method | Prompts the user to create a new script file at the root level of the project. |
| triggerCreateFileInFolder | Method | Prompts the user to create a new script file within the context of the selected folder node. |
| triggerDeleteNode | Method | Handles the deletion of a script or a folder and its contents, after user confirmation. |
| triggerDeleteNodeFromMenu | Method | Triggers the deletion process using the currently selected context menu node. |
| saveCurrentChanges | Method | Iterates over all dirty tabs, saves their content via [AssetCodeService](/src/code-editor/editor/asset-code.service.ts), and then triggers a full workspace compilation. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by observing changes in the [EditorStateService](/src/editor/services/editor-state.service.ts) to determine the active project. Upon project activation, it loads the entire workspace tree via [AssetCodeService](/src/code-editor/editor/asset-code.service.ts) and initializes Monaco Editor instances for all scripts. State changes, such as content modification in Monaco, trigger updates to the `isDirty` flag. Saving triggers a sequence: iterating over dirty tabs to persist changes, followed by calling [BrowserCompilerService](/src/code-editor/editor/browser-compiler.service.ts) to perform type checking and bundling.
- **Side Effects:** Interacts heavily with external state and APIs: network calls are made via [AssetCodeService](/src/code-editor/editor/asset-code.service.ts) for loading/saving scripts, and compilation/type-checking is performed via [BrowserCompilerService](/src/code-editor/editor/browser-compiler.service.ts). It mutates the DOM via [MonacoService](/src/code-editor/editor/monaco.service.ts) and interacts with the browser lifecycle (e.g., `window:beforeunload`).
- **Error Handling:** Catches errors during script loading, saving, and compilation, displaying user-facing `ToastMessage` notifications via `showToast`. Type errors are captured by Monaco and reported via `errorCount`/`warningCount`, while compilation errors are reported by the compiler service and displayed as toasts.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common`, `rxjs`
- **Internal:** [Icon](/src/app/components/icon/icon.ts), [AssetCodeService](/src/code-editor/editor/asset-code.service.ts), [ScriptFile](/src/code-editor/editor/asset-code.models.ts), [WorkspaceNode](/src/code-editor/editor/asset-code.models.ts), [BrowserCompilerService](/src/code-editor/editor/browser-compiler.service.ts), [ENTRY_SCRIPT](/src/code-editor/editor/script-workspace.ts), [SCRIPTS_DIR](/src/code-editor/editor/script-workspace.ts), [buildWorkspaceTree](/src/code-editor/editor/script-workspace.ts), [classNameFor](/src/code-editor/editor/script-workspace.ts), [normalizeScriptPath](/src/code-editor/editor/script-workspace.ts), [scriptTemplate](/src/code-editor/editor/script-templates.ts), [EditorStateService](/src/editor/services/editor-state.service.ts), [LoadingService](/src/app/services/loading.service.ts), [ActivatedRoute](/src/angular/router.ts), [Router](/src/angular/router.ts), [MonacoService](/src/code-editor/editor/monaco.service.ts), [WorkspaceComponent](/src/editor/components/workspace/workspace.ts)