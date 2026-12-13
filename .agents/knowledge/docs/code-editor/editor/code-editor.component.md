# CodeWorkspaceComponent (`src/code-editor/editor/code-editor.component.ts`)

This component manages the entire code editing environment, handling file loading, tab management, Monaco editor integration, saving changes, and compilation of the project workspace.

## Look here to
- How to trigger the loading of the entire project workspace when the component initializes.
- Where to modify the logic for creating a new script file either at the root or within a selected folder.
- How to handle user interaction for opening a specific script file from the workspace tree.
- Where to hook into the process of saving all dirty script content before compilation.
- How to change the behavior when a user attempts to close a tab that has unsaved changes.
- Where to configure the initial project ID if the component is loaded directly via a route parameter.

## Not here
- The definition of the `WorkspaceNode` structure: found in `../asset-code.models`.
- The logic for compiling code using esbuild-wasm: handled by `BrowserCompilerService` ([../browser-compiler.service.md]).
- The mechanism for loading engine typings: uses `AssetCodeService` ([../asset-code.service.md]).
- The logic for managing the overall application state and active project: handled by `EditorStateService` ([@editor/services/editor-state.service.md]).

## How it works
### Initialization and Project Loading
1. The component initializes by calling `ngOnInit()`, which checks the route parameters for a `project` ID and updates `EditorStateService` if necessary.
2. `ngAfterViewInit()` triggers `monacoService.loadDependencies()`, which upon completion calls `initMonacoInstance()`.
3. `initMonacoInstance()` creates the Monaco editor instance and, if a `projectId` exists, calls `loadWorkspaceTree()` and `loadIntelliSenseDefinitions()`.
4. `loadWorkspaceTree()` fetches all scripts for the `projectId` via `codeService.loadWorkspace()`, populates `this.scripts`, creates Monaco models for each script, and calls `refreshTree()` to build the `rootNode`.
5. If no script is requested and no tabs exist, it attempts to open the `ENTRY_SCRIPT`.

### Opening a Script
1. `handleNodeClick(node)` is called when a node in the workspace tree is clicked. If the node is a script, it calls `openScript()`.
2. `openScript(script)` checks if a tab for that script already exists; if so, it selects the existing tab. Otherwise, it calls `createNewTab()`.
3. `createNewTab(fileResult)` creates a new `EditorTab`, initializes the Monaco model via `monacoService.createOrGetModel()`, and sets up a content change listener to mark the tab as dirty.

### Saving and Compilation Flow
1. `saveCurrentChanges()` is triggered (e.g., by Ctrl+S). It iterates over all dirty tabs, retrieves the current model value, and calls `codeService.saveScript()` for each.
2. If saving succeeds, it calls `executeWorkspaceCompilation()`.
3. `executeWorkspaceCompilation()` first runs `monacoService.typeErrors()` across all scripts to check for TypeScript errors. If errors exist, compilation stops, and status is set to "error".
4. If type checking passes, it bundles the script contents using `compiler.bundle()`.
5. If bundling succeeds, `codeService.publishBundle()` saves the resulting code, and the status is set to "success".

### Context Menu and File Operations
1. `onGlobalContextMenu` captures the context menu event to prevent default browser behavior.
2. `openContextMenu` sets the visibility and coordinates for the context menu based on the clicked `WorkspaceNode`.
3. `triggerCreateFileAtRoot()` or `triggerCreateFileInFolder()` prompts the user and calls `createScript()`.
4. `createScript(input)` validates the path, generates template content using `scriptTemplate()`, calls `codeService.createScript()`, adds the script to `this.scripts`, creates the Monaco model, and refreshes the tree.
5. `triggerDeleteNode()` handles deletion, filtering scripts based on the node (directory or file), confirming deletion, calling `codeService.deleteScript()`, disposing of the model, and refreshing the tree.

## Changing it
### Modifying the Compilation Target Script
1. Change the value of `ENTRY_SCRIPT` in `../script-workspace`.
2. Update the logic in `executeWorkspaceCompilation()` if the entry point needs to be dynamically determined instead of being a constant.

### Changing Script Template Generation
1. Modify the `scriptTemplate` function in `../script-templates`.
2. Update the logic in `createScript()` if the template generation needs to depend on more than just the path.

### Altering Tab Closing Behavior
1. Modify the confirmation message logic within `closeTab()` to change the prompt text or behavior.
2. If the requirement is to *always* save before closing, modify `forceCloseTab()` to ensure `tabToClose.isDirty` is false before proceeding, potentially forcing a save call.

## Contracts & pitfalls
- The component relies on `EditorStateService` to correctly provide `projectId` via `editorState.activeProject()`. If this state is inconsistent, loading will fail.
- The `monacoService` must be fully initialized (`isEditorReady()`) before `loadWorkspaceTree()` is called, otherwise, models will not be created correctly.
- When closing a tab (`forceCloseTab`), if the tab was dirty, the model's content is reverted to the last saved state (`tabToClose.file.content`), discarding unsaved local edits.
- The compilation process assumes that all scripts listed in `this.scripts` are valid and importable by the `BrowserCompilerService`.
- The `unloadNotification` listener prevents browser exit if `hasUnsavedChanges()` is true, which relies on `isDirty` flags being accurate across all tabs.

## Configuration
No configuration.
