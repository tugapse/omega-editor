## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **HomeService** | [app/components/home/home.service.ts](/app/components/home/home.service.ts) |

This service manages the state and business logic for the main projects hub view. Its primary responsibility is to fetch, store, and manipulate the collection of user projects, including handling operations like creation, updating, archiving, and deletion. It provides computed properties that derive the currently visible, sorted, and filtered list of projects based on user preferences.

The `HomeService` acts as a central state management layer for the project listing feature. It orchestrates interactions with lower-level API services, such as [ProjectService](/api/services/project.service.md) and [AssetService](/api/services/asset.service.md), to persist and retrieve project data. It exposes reactive signals to components, allowing them to react automatically to changes in project lists, loading states, and user notifications.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `HomeNotice` | Interface | Defines the structure for a transient notification displayed to the user, containing text and type ('info' or 'error'). |
| `HomeDialog` | Type | Defines the structure for dialogs that can be presented over the hub, distinguishing between 'new' and 'delete' kinds. |
| `HomeService` | Class | Manages the state and logic for the projects hub, providing methods to load, modify, and interact with project data. |
| `projects` | Signal | Read-only signal holding the current array of all `ProjectResponse` objects. |
| `loading` | Signal | Read-only signal indicating if an asynchronous operation is currently in progress. |
| `loadError` | Signal | Read-only signal holding an error message if project loading fails. |
| `templates` | Signal | Read-only signal holding available `ProjectTemplate` definitions. |
| `notice` | Signal | Read-only signal holding the current `HomeNotice` to be displayed. |
| `dialog` | Signal | Read-only signal holding the current `HomeDialog` to be displayed. |
| `query` | Signal | Read-only signal representing the current search query string applied to projects. |
| `sort` | Signal | Read-only signal representing the current sorting preference (`ProjectSort`). |
| `view` | Signal | Read-only signal representing the current display view preference (`ProjectView`). |
| `showArchived` | Signal | Read-only signal indicating whether archived projects should be visible. |
| `visible` | Computed | Computed signal returning the final, filtered, and sorted list of projects based on current state. |
| `archivedCount` | Computed | Computed signal returning the total count of archived projects. |
| `activeCount` | Computed | Computed signal returning the total count of non-archived projects. |
| `continueList` | Computed | Computed signal returning a list of projects that can be continued from. |
| `load()` | Method | Asynchronously fetches the initial list of projects from the backend. |
| `loadTemplates()` | Method | Asynchronously fetches the list of available project templates. |
| `find(id)` | Method | Retrieves a specific `ProjectResponse` object by its ID from the current project list. |
| `setSort(sort)` | Method | Updates the sorting preference and persists it to local storage. |
| `setView(view)` | Method | Updates the view preference and persists it to local storage. |
| `create(name, template, description)` | Method | Creates a new project via the API and adds it to the local state. |
| `update(project, changes)` | Method | Persists changes (name, description, status, settings) to an existing project. |
| `setArchived(project, archived)` | Method | Changes the archived status of a project and updates the local state. |
| `setStartScene(project, sceneId, sceneName)` | Method | Updates the project's settings to set a specific scene as the starting scene. |
| `refresh(project)` | Method | Refetches the latest data for a specific project from the API and updates the local state. |
| `remove(project)` | Method | Deletes a project and all associated assets from the backend and local state. |
| `duplicate(project)` | Method | Creates a copy of a project via the API, updates the state, and handles loading feedback. |
| `exportZip(project)` | Method | Triggers the download of the project contents as a `.omega.zip` file. |
| `importZip(file)` | Method | Imports a project from a local `.zip` file, updates state, and navigates to the project page. |
| `openProjectPage(project)` | Method | Navigates the router to the main view page for the given project ID. |
| `openCodeEditor(project)` | Method | Navigates the router to the code editor view for the given project ID. |
| `openScene(project, sceneId)` | Method | Navigates the router to a specific scene within a project. |
| `openInEditor(project)` | Method | Attempts to open the project in the editor, prioritizing the last opened scene or the start scene. |
| `listScenes(project)` | Method | Fetches all assets of type 'Scene' associated with a given project ID. |
| `createScene(project, name, existing)` | Method | Creates a new, default scene asset within the project's scenes folder. |
| `renameScene(project, scene, name)` | Method | Renames an existing scene asset within the project. |
| `duplicateScene(project, scene, all)` | Method | Creates a copy of an existing scene asset within the project. |
| `trashScene(project, scene)` | Method | Deletes a scene asset from the project's assets. |
| `notify(text, type)` | Method | Sets a temporary notification message, managing its display duration. |
| `fail(err, fallback)` | Method | Logs an error and displays a standardized error notification. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service manages state using Angular Signals. Project listing is driven by `load()`, which calls `projectsApi.listProjects()` and updates the `projects` signal. Derived state (`visible`, `archivedCount`, etc.) is calculated via computed signals, which execute whenever their dependencies (`projects`, `query`, `sort`, `showArchived`) change. Project modifications (create, update, delete) are asynchronous operations that interact with the backend via `projectsApi` and update the local state upon success. Scene management involves complex asset operations via `assets` service, including creating default scene structures and handling file renaming/duplication logic.
- **Side Effects:** The code heavily interacts with the network via `ProjectService` and `AssetService` calls (e.g., `listProjects`, `createProject`, `updateProject`). It reads and writes to the browser's `localStorage` to persist user preferences (`readPrefs`, `savePrefs`). It also manipulates the browser's `window` object for file downloads (`URL.createObjectURL`, `document.createElement('a')`) during `exportZip`.
- **Error Handling:** Network failures during API calls are caught, leading to the setting of the `loadError` signal or triggering the `fail` method, which displays a user-facing error notification via `notify`. Local storage operations use `try...catch` blocks to handle potential parsing or writing errors gracefully.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/router`, `rxjs`
- **Internal:** [ProjectService](/api/services/project.service.md), [AssetService](/api/services/asset.service.md), [LoadingService](/services/loading.service.md), [omega-api.models.AssetResponse](/api/models/omega-api.models.md), [omega-api.models.ProjectResponse](/api/models/omega-api.models.md), [omega-api.models.ProjectTemplate](/api/models/omega-api.models.md), [home-utils.continueProjects](/app/components/home/home-utils.ts), [home-utils.filterProjects](/app/components/home/home-utils.ts), [home-utils.freeCopyName](/app/components/home/home-utils.ts), [home-utils.isArchived](/app/components/home/home-utils.ts), [home-utils.ProjectSort](/app/components/home/home-utils.ts), [home-utils.ProjectView](/app/components/home/home-utils.ts), [home-utils.sceneDisplayName](/app/components/home/home-utils.ts), [home-utils.sceneFileName](/app/components/home/home-utils.ts), [home-utils.sceneToOpen](/app/components/home/home-utils.ts), [home-utils.sortProjects](/app/components/home/home-utils.ts)