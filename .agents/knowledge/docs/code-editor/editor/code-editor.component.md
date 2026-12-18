# CodeWorkspaceComponent (`src/code-editor/editor/code-editor.component.ts`)

This component manages the entire code editing environment, handling file loading, tab management, Monaco editor integration, and the compilation/saving lifecycle for a project.

## Look here to
- How do I trigger a full workspace compilation after changes are made?
- Where is the logic to load the project structure and initialize Monaco models?
- How can I handle user interaction like opening/closing folders in the file tree?
- What happens when the user navigates away from the page with unsaved changes?
- How is the Monaco editor initialized and linked to the component lifecycle?

## Not here
- The definition of a single file's content structure: defined in `../asset-code.models`.
- The core logic for project state management: handled by `EditorStateService` ([editor/core/editor-state.service.md]).
- The UI component for displaying icons: provided by `Icon` ([app/components/icon/icon.md]).
- The mechanism for showing transient notifications: provided by `LoadingService` ([app/services/loading.service.md]).

## How it works
### Initialization and Project Loading
1. Component initializes, showing loading indicator via `loadingService.show()`.
2. `ngOnInit` checks route parameters for a `project` ID; if present and different from the active project, it calls `editorState.setActiveProject()`.
3. `ngAfterViewInit` calls `monacoService.loadDependencies()`, which triggers `initMonacoInstance()` upon completion.
4. The `effect` hook monitors `editorState.activeProject()`: if a project is active, it calls `loadWorkspaceTree()` and `loadIntelliSenseDefinitions()`. If the project is cleared, it cleans up models and tabs.

### Loading Workspace Structure
1. `loadWorkspaceTree()` fetches all project scripts via `codeService.loadWorkspace(projectId)`.
2. For each script, it calls `monacoService.createOrGetModel()` to set up the editor instance.
3. `refreshTree()` builds the `rootNode` structure using `ScriptPaths.tree()` based on loaded script paths.
4. If no script was requested via `editorState.requestedScript()`, it attempts to open the `ENTRY_SCRIPT` or the first script found.

### Opening and Managing Tabs
1. `handleNodeClick()` checks if the clicked node is a directory (calls `toggleFolder`) or a file (calls `openScript`).
2. `openScript()` checks if a tab for the script exists; if so, it calls `selectTab()`; otherwise, it calls `createNewTab()`.
3. `createNewTab()` creates the `EditorTab` structure, initializes the Monaco model, and sets up a content change listener that flags the tab as `isDirty`.
4. `selectTab()` updates `activeTab` and tells `monacoService.setModel()` to display the correct model.

### Saving and Compilation Flow
1. `saveCurrentChanges()` is triggered (e.g., on Monaco content change). It iterates over dirty tabs, calls `codeService.saveScript()` for each, and updates the local `tab.file.content`.
2. After saving, it calls `executeWorkspaceCompilation()`.
3. `executeWorkspaceCompilation()` first checks for type errors using `monacoService.typeErrors()`. If errors exist, compilation stops, and status is set to "error".
4. If type checking passes, it bundles all script contents using `compiler.bundle()`.
5. If bundling succeeds, `codeService.publishBundle()` is called, and `compileStatus` is set to "success".

## Changing it
### Modifying the Compilation Trigger
1. Update the content change listener within `createNewTab` to call `saveCurrentChanges()` instead of just setting `isDirty = true`.
2. Ensure `saveCurrentChanges()` correctly handles the asynchronous nature of the save operation before proceeding to compilation.

### Changing Initial Project Loading Behavior
1. Modify the `effect` hook monitoring `editorState.activeProject()` to introduce a check for a specific configuration flag before calling `loadWorkspaceTree()`.
2. Update `ngOnInit` to conditionally call `editorState.setActiveProject()` based on a new parameter read from the route.

### Implementing a New Context Menu Action
1. Add a new public method, e.g., `triggerNewAction()`, to the component.
2. Update the template to bind a new event handler to this method.
3. Implement the logic inside `triggerNewAction()` using existing services (`codeService`, `editorState`) to perform the desired operation.

## Contracts & pitfalls
- The component relies on `monacoService.isEditorReady()` being true before attempting to load any workspace data (`loadWorkspaceTree`, `initMonacoInstance`).
- `forceCloseTab` reverts content to the original `tab.file.content` if the tab was dirty, meaning unsaved changes are lost upon closing unless the user confirms.
- `saveCurrentChanges` relies on `codeService.saveScript` succeeding for *all* dirty tabs before proceeding to compilation; failure in one tab halts the entire save/compile sequence.
- The component assumes `ScriptPaths.normalize()` provides a valid path string for backend operations.

## Configuration
No configuration.
