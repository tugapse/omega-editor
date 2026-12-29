# CodeWorkspaceComponent (`src/code-editor/editor/code-editor.component.ts`)

This component manages the entire code editing environment, handling file loading, tab management, Monaco editor integration, and project compilation/saving within a workspace.

## Look here to
- How do I initialize the editor when the component loads, especially when running inside a window?
- Where is the logic to load the project structure (`WorkspaceNode`) and individual script contents?
- How can I trigger a full compilation after changes are made in the editor tabs?
- What is the flow for opening a specific script file in a new or existing tab?
- How does the component handle user actions like closing tabs or deleting nodes from the tree?
- Where is the logic for loading engine typings into Monaco for IntelliSense?

## Not here
- The definition of a single tab structure: defined by the `EditorTab` interface.
- The specific logic for Monaco editor instance creation: handled by `MonacoService` ([../monaco.service.md](/src/code-editor/editor/monaco.service.md)).
- The mechanism for navigating back to the previous view: handled by `Router` and `EditorStateService` ([../editor/core/editor-state.service.md](/editor/core/editor-state.service.md)).

## How it works
### Initialization via `effect`
1. The `effect` runs upon component initialization, checking `editorState.activeProject()`.
2. If a project ID exists, it calls `closeAllTabsWithoutCheck()`, `disposeWorkspaceModels()`, `loadWorkspaceTree()`, and `loadIntelliSenseDefinitions()`.
3. If no project ID exists, it clears state and disposes models.

### Component Lifecycle Initialization (`ngOnInit` and `ngAfterViewInit`)
1. `ngOnInit` checks if `windowed` is false; if so, it shows a loading indicator via `loadingService.show()`.
2. It reads the `project` ID from route parameters or query parameters, setting `returnScene` if necessary.
3. It sets the central view in `editorState` to "code".
4. `ngAfterViewInit` calls `monacoService.loadDependencies()`, which triggers `initMonacoInstance()` upon completion.
5. `initMonacoInstance` creates the Monaco editor instance, registering `saveCurrentChanges` as the content change callback, and sets up error/warning listeners.
6. If `projectId` is set, it calls `loadWorkspaceTree()` and `loadIntelliSenseDefinitions()`.

### Loading Workspace and Scripts
1. `loadWorkspaceTree()` fetches all scripts for the `projectId` using `codeService.loadWorkspace(projectId)`.
2. It iterates through the returned scripts, calling `monacoService.createOrGetModel()` for each script path/content.
3. It calls `refreshTree()` to build the `rootNode` structure.
4. If no tabs exist, it attempts to open the `ENTRY_SCRIPT`.

### Opening a Script
1. `handleNodeClick` checks if the clicked node is a directory (calling `toggleFolder`) or a file.
2. If it's a file, `openScript(script)` is called.
3. `openScript` checks if a tab for the script exists; if so, it calls `selectTab()`; otherwise, it calls `createNewTab()`.
4. `createNewTab` creates the `EditorTab`, initializes the Monaco model via `monacoService.createOrGetModel()`, and sets up a content change listener that sets `isDirty = true` on modification.

### Saving and Compiling
1. `saveCurrentChanges()` is triggered by Monaco content changes.
2. It iterates over dirty tabs, calls `codeService.saveScript()` for each, and updates the tab's content locally.
3. After saving, it calls `executeWorkspaceCompilation()`.
4. `executeWorkspaceCompilation()` first checks for type errors using `monacoService.typeErrors()`. If errors exist, it sets `compileStatus` to "error" and shows a toast.
5. If types are clean, it bundles the code using `compiler.bundle(files, ENTRY_SCRIPT)`.
6. If bundling succeeds, it calls `codeService.publishBundle()` and sets `compileStatus` to "success".

## Changing it
### Modifying the compilation trigger mechanism
1. Update the content change listener within `createNewTab` to call a different method instead of `this.saveCurrentChanges()`.
2. If the new method is asynchronous, ensure it correctly handles the `isSaving` state flag.
3. Verify that `saveCurrentChanges` still correctly calls `executeWorkspaceCompilation` after saving.

### Altering how the initial script is selected
1. Modify the logic inside `loadWorkspaceTree()` where it checks `if (this.tabs.length === 0)`.
2. Change the condition used to find the first script (e.g., change from `ENTRY_SCRIPT` to a different default path).
3. Ensure `openScript(first)` is called with the correct `ScriptFile` object.

### Changing the context menu creation flow
1. Modify `openContextMenu` to use a different element reference than `(event.currentTarget as HTMLElement).closest(".workspace-root")!`.
2. If changing the root element, ensure the coordinate calculation logic remains valid relative to the new root.

## Contracts & pitfalls
- The component relies on `EditorStateService` ([../editor/core/editor-state.service.md](/editor/core/editor-state.service.md)) to provide a valid `projectId` via `activeProject()`. If this is null, the editor state is reset.
- The component assumes that `ScriptPaths.toVirtual(script.path)` correctly maps paths to valid Monaco model identifiers used across the application.
- `forceCloseTab` reverts content to `tab.file.content` if `isDirty` is true, meaning unsaved changes are lost upon closing unless the user explicitly confirms saving elsewhere.
- The `saveCurrentChanges` method relies on `codeService.saveScript` succeeding for *all* dirty tabs before proceeding to compilation; failure on one tab halts the save/compile sequence.
- `unloadNotification` relies on `hasUnsavedChanges()` being accurate based on the `isDirty` flag on all `tabs`.

## Configuration
No configuration.
