## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetsExplorerService | [src/editor/components/asset-explorer/assets-explorer.service.ts](/src/editor/components/asset-explorer/assets-explorer.service.ts) |

This service is the central state management hub for the Asset Explorer panel, responsible for fetching, organizing, and presenting project assets (files and folders). It manages the entire lifecycle of asset browsing, including navigation, selection, searching, and performing CRUD operations like renaming, moving, and deleting assets.

It acts as a service layer, mediating between the UI components that render the explorer and the underlying API services like [AssetService](/src/app/api/services/asset.service.ts) and [ProjectService](/src/app/api/services/project.service.ts). It maintains complex state derived from user preferences and the current project context, ensuring a consistent view across different parts of the application.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ViewMode` | Type | Defines the display mode for assets: 'grid' or 'list'. |
| `Notice` | Interface | Structure for displaying transient notifications, containing text and type ('info' or 'error'). |
| `errorMessage` | Function | Processes an error object (like `HttpErrorResponse`) to return a user-friendly error message, using a provided fallback. |
| `AssetsExplorerService` | Class | Manages the state and logic for the Asset Explorer panel. |
| `AssetsExplorerService.projectId` | Signal | The ID of the currently loaded project. |
| `AssetsExplorerService.projectName` | Signal | The name of the currently loaded project. |
| `AssetsExplorerService.files` | Signal | The array of all loaded `FileEntry` objects for the project. |
| `AssetsExplorerService.explicitFolders` | Signal | The list of explicitly defined folder paths. |
| `AssetsExplorerService.trash` | Signal | The array of assets currently in the trash. |
| `AssetsExplorerService.loading` | Signal | Boolean indicating if asset data is currently being loaded. |
| `AssetsExplorerService.loadError` | Signal | Stores any error message encountered during asset loading. |
| `AssetsExplorerService.currentFolder` | Signal | The path of the folder currently being viewed. |
| `AssetsExplorerService.selection` | Signal | A `ReadonlySet` containing the keys of currently selected assets. |
| `AssetsExplorerService.anchor` | Signal | The key of the last item clicked, used for range selection. |
| `AssetsExplorerService.expanded` | Signal | A `ReadonlySet` tracking which folders are expanded in the tree view. |
| `AssetsExplorerService.query` | Signal | The text input for filtering assets via search. |
| `AssetsExplorerService.showTrash` | Signal | Boolean flag to switch the view to the trash contents. |
| `AssetsExplorerService.viewMode` | Signal | The current view mode ('grid' or 'list'), derived from local storage preferences. |
| `AssetsExplorerService.sortKey` | Signal | The key used to sort the displayed assets. |
| `AssetsExplorerService.sortDesc` | Signal | Boolean indicating if the sort order is descending. |
| `AssetsExplorerService.renaming` | Signal | Stores the key of the entry currently being renamed inline. |
| `AssetsExplorerService.notice` | Signal | Holds the current notification object to be displayed. |
| `AssetsExplorerService.usages` | Signal | A map tracking which files reference a given asset ID. |
| `AssetsExplorerService.folderPaths` | Computed | Derived list of all possible folder paths based on files and explicit folders. |
| `AssetsExplorerService.tree` | Computed | Derived hierarchical structure of the asset folders. |
| `AssetsExplorerService.crumbs` | Computed | Derived breadcrumb navigation path based on the current folder. |
| `AssetsExplorerService.searching` | Computed | Boolean indicating if a search query is active. |
| `AssetsExplorerService.entries` | Computed | The final, sorted, and filtered list of assets displayed in the main view. |
| `AssetsExplorerService.selectedEntries` | Computed | Filters the main entries to return only those matching the current selection set. |
| `AssetsExplorerService.navigate` | Method | Changes the view to a specific folder path, resetting selection and query. |
| `AssetsExplorerService.up` | Method | Navigates up to the parent folder of the current view. |
| `AssetsExplorerService.toggleExpanded` | Method | Toggles the expanded state of a specific folder path. |
| `AssetsExplorerService.setTrashView` | Method | Switches the view to or from the trash panel. |
| `AssetsExplorerService.setSort` | Method | Changes the sorting criteria and toggles direction if the same key is selected. |
| `AssetsExplorerService.clearSelection` | Method | Clears the current selection and anchor point. |
| `AssetsExplorerService.select` | Method | Selects a single asset entry by its key. |
| `AssetsExplorerService.clickSelect` | Method | Handles complex selection logic based on Ctrl (toggle) and Shift (range selection). |
| `AssetsExplorerService.selectAll` | Method | Selects all currently visible entries. |
| `AssetsExplorerService.moveSelection` | Method | Moves the selection cursor by a specified delta, optionally extending the selection. |
| `AssetsExplorerService.notify` | Method | Displays a temporary notification message to the user. |
| `AssetsExplorerService.fail` | Method | Logs an error and displays a failure notification. |
| `AssetsExplorerService.isLocked` | Method | Checks if an asset is generated by the system and thus cannot be modified. |
| `AssetsExplorerService.findFile` | Method | Retrieves a `FileEntry` object from the internal file list using its ID. |
| `AssetsExplorerService.namesIn` | Method | Returns an array of names of all files and folders within a specified path. |
| `AssetsExplorerService.rename` | Method | Attempts to rename an asset, validating names and performing the API call. |
| `AssetsExplorerService.move` | Method | Moves a list of assets into a specified target folder, handling name conflicts. |
| `AssetsExplorerService.trashEntries` | Method | Moves selected, non-locked assets to the trash after user confirmation and usage checks. |
| `AssetsExplorerService.restore` | Method | Restores assets from the trash back into the project structure. |
| `AssetsExplorerService.deletePermanently` | Method | Permanently deletes selected files from the project, bypassing the trash. |
| `AssetsExplorerService.emptyTrash` | Method | Permanently deletes all items currently residing in the trash. |
| `AssetsExplorerService.newFolder` | Method | Creates a new folder in the current directory and initiates renaming. |
| `AssetsExplorerService.newScene` | Method | Creates a default scene file in the current directory. |
| `AssetsExplorerService.newScript` | Method | Creates a default behaviour script file, ensuring it lands in the designated scripts directory. |
| `AssetsExplorerService.createFile` | Method | Handles the creation of a new asset via the API, updates state, and sets the renaming context. |
| `AssetsExplorerService.duplicate` | Method | Creates a copy of a selected asset using the API. |
| `AssetsExplorerService.download` | Method | Triggers a browser download of a selected asset's raw content. |
| `AssetsExplorerService.copyReference` | Method | Copies the asset reference string (`asset://<id>`) to the clipboard. |
| `AssetsExplorerService.loadUsages` | Method | Fetches and caches the list of assets that reference a given file. |
| `AssetsExplorerService.openScene` | Method | Opens a scene asset in the editor, prompting the user about potential data loss. |
| `AssetsExplorerService.openScript` | Method | Opens a script asset directly in the code editor, provided it is in the correct directory. |
| `AssetsExplorerService.ask` | Method | Wraps the `ConfirmationService` to return a promise-based confirmation dialog result. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service relies heavily on Angular Signals for reactive state management. State changes (like `currentFolder` or `files`) trigger computed properties (`entries`, `tree`, `crumbs`) which automatically recalculate the displayed data. Navigation and selection logic are managed by tracking the `anchor` and applying range selection based on `Shift` key presses. Asset modification operations (rename, move, trash) involve sequential asynchronous calls to the backend via `AssetService` and `ProjectService`, followed by a call to `refresh()` to synchronize the local state with the server.
- **Side Effects:** The code interacts extensively with external systems:
    - Network: Calls to `AssetService` and `ProjectService` (e.g., `listAssets`, `moveFolder`, `deleteAsset`).
    - Local Storage: Reads and writes user preferences (`viewMode`, `sortKey`, `sortDesc`) using `localStorage`.
    - Browser APIs: Uses `window.location.assign` for opening scenes and `navigator.clipboard.writeText` for copying references.
    - Console: Uses `console.error` within `fail`.
- **Error Handling:** Errors from API calls are caught and processed by the `errorMessage` utility function, which checks for `HttpErrorResponse` details. Failures result in a notification being displayed via `notify()`, and the state is generally rolled back or remains unchanged until a successful `refresh()` call.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`, `rxjs`
- **Internal:**
    - [AssetService](/src/app/api/services/asset.service.ts)
    - [ProjectService](/src/app/api/services/project.service.ts)
    - [ConfirmationService](/src/app/services/confirmation.service.ts)
    - [EditorStateService](/src/editor/components/asset-explorer/services/editor-state.service.ts)
    - [AssetResponse](/src/app/api/models/omega-api.models.ts)
    - [FileEntry](/src/editor/components/asset-explorer/asset-paths.ts)
    - [AssetEntry](/src/editor/components/asset-explorer/asset-paths.ts)
    - [SortKey](/src/editor/components/asset-explorer/asset-paths.ts)
    - [allFolderPaths](/src/editor/components/asset-explorer/asset-paths.ts)
    - [buildFolderTree](/src/editor/components/asset-explorer/asset-paths.ts)
    - [breadcrumb](/src/editor/components/asset-explorer/asset-paths.ts)
    - [searchEntries](/src/editor/components/asset-explorer/asset-paths.ts)
    - [entriesIn](/src/editor/components/asset-explorer/asset-paths.ts)
    - [parentPath](/src/editor/components/asset-explorer/asset-paths.ts)
    - [renamedName](/src/editor/components/asset-explorer/asset-paths.ts)
    - [nameError](/src/editor/components/asset-explorer/asset-paths.ts)
    - [joinPath](/src/editor/components/asset-explorer/asset-paths.ts)
    - [toFileEntry](/src/editor/components/asset-explorer/asset-paths.ts)
    - [classNameFor](/src/code-editor/script-workspace.ts)
    - [SCRIPTS_DIR](/src/code-editor/script-workspace.ts)
    - [scriptTemplate](/src/code-editor/script-templates.ts)
    - [createDefaultScene](/src/editor/scene/default-scene.ts)