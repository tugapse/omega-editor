# CodeWorkspaceComponent (`src/code-editor/editor/code-editor.component.ts`)

This component manages the entire code editing environment, handling file loading, tab management, Monaco editor integration, and project compilation/saving.

## Look here to
- How do I ensure the editor initializes correctly when the component is loaded?
- Where is the logic to load the project structure (`WorkspaceNode`) from the backend?
- How can I trigger a full project compilation after changes are made?
- What controls the behavior when the user tries to navigate away from the editor?
- How are new script files created and added to the workspace?
- Where is the logic for opening the editor in a separate window?

## Not here
- The structure of a single tab is defined in the `EditorTab` interface.
- The definition of a script file structure is in `ScriptFile` from `../asset-code.models`.
- The logic for managing the overall application state, including active projects, is in [editor/core/editor-state.service.md](/editor/core/editor-state.service.md).
- The specific implementation of Monaco editor model management is handled by `MonacoService`.

## How it works
### Component Initialization Flow
1. The `constructor` runs an `effect` that monitors `editorState.activeProject()`. If a project ID is present and the Monaco editor is ready, it calls `closeAllTabsWithoutCheck()`, `disposeWorkspaceModels()`, `loadWorkspaceTree()`, and `loadIntelliSenseDefinitions()`.
2. `ngOnInit` checks route parameters: if not windowed, it determines the `returnScene` and sets the central view to "code" via `editorState.setCentralView("code")`. It also ensures the active project matches the route if provided.
3. `ngAfterViewInit` calls `monacoService.loadDependencies()`, which triggers `initMonacoInstance()` upon completion.
4. `initMonacoInstance` creates the Monaco editor instance, setting up listeners for content changes (which calls `saveCurrentChanges()`) and compiler errors/warnings. If `projectId` is set, it calls `loadWorkspaceTree()` and `loadIntelliSenseDefinitions()`.

### Loading Workspace and Initializing Tabs
1. `loadWorkspaceTree()` fetches all scripts for the `projectId` via `codeService.loadWorkspace(projectId)`.
2. For each script, it creates or gets a Monaco model using `monacoService.createOrGetModel()` and stores it in the `scripts` array.
3. It calls `refreshTree()` to build the `rootNode` structure.
4. If no tabs exist, it attempts to open the entry script (`ENTRY_SCRIPT`) using `openScript()`.

### Opening a Script
1. `handleNodeClick()` checks if the clicked node is a directory (calling `toggleFolder`) or a file. If it's a file, it calls `openScript()`.
2. `openScript()` checks if a tab for the script path exists in `tabs`. If so, it calls `selectTab()`; otherwise, it calls `createNewTab()`.
3. `createNewTab()` creates the Monaco model, sets up a content change listener that marks the tab as dirty, and adds the tab to the `tabs` array, finally calling `selectTab()`.

### Saving and Compiling
1. `saveCurrentChanges()` is triggered by Monaco content changes. It iterates over all dirty tabs, calls `codeService.saveScript()` for each, updates the local tab state (`isDirty = false`), and then calls `executeWorkspaceCompilation()`.
2. `executeWorkspaceCompilation()` first checks for type errors using `monacoService.typeErrors()`. If none, it bundles the current script contents using `compiler.bundle(files, ENTRY_SCRIPT)`.
3. If bundling succeeds, it publishes the bundle via `codeService.publishBundle()` and sets `compileStatus` to "success".

## Changing it
### Modifying how scripts are loaded on startup
1. Adjust the logic within the `constructor`'s `effect` block to change when `loadWorkspaceTree()` is called (e.g., only if `windowed` is false).
2. If changing the dependency on `editorState.activeProject()`, ensure the necessary state updates are handled in [editor/core/editor-state.service.md](/editor/core/editor-state.service.md).

### Changing the default script opened on load
1. Modify the conditional logic inside `loadWorkspaceTree()` where `this.scripts.find((f) => f.path === ENTRY_SCRIPT)` is executed to select a different default script path.

### Altering the compilation trigger
1. Change the callback passed to `monacoService.createEditor()` in `initMonacoInstance()` to trigger a different function instead of `this.saveCurrentChanges()`.

## Contracts & pitfalls
- The `tabs` array and `activeTab` must be kept in sync with the state managed by `monacoService` when switching tabs.
- `forceCloseTab` reverts content to `tabToClose.file.content` if `isDirty` is true; this assumes `tabToClose.file.content` holds the last successfully saved state.
- The `effect` in the constructor relies on `monacoService.isEditorReady()` being accurate before attempting to load the workspace.
- `saveCurrentChanges` assumes that if a script exists in `this.scripts`, it can be found by path when iterating over dirty tabs.
- `unloadNotification` relies on `hasUnsavedChanges()` being the single source of truth for dirty state across all tabs.

## Configuration
No configuration.
