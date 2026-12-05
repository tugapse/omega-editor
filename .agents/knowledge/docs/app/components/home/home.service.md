## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| HomeService | /app/components/home/home.service.ts |

This component serves as the central state management and business logic hub for the main projects dashboard. Its primary responsibility is to manage the collection of user projects, handle CRUD operations (Create, Read, Update, Delete), and manage the state related to project viewing preferences, sorting, and notifications. It abstracts the complex interactions with the backend API services to provide a clean, reactive interface for the UI components.

The `HomeService` acts as a high-level service layer, orchestrating data flow between the UI and the underlying API clients like [ProjectService](/app/components/home/home.service.ts) and [AssetService](/app/components/home/home.service.ts). It manages local state via Angular Signals, persisting user preferences (like sort order and view mode) to `localStorage` via helper functions, ensuring a consistent user experience across sessions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `HomeNotice` | Interface | Defines the structure for displaying temporary informational or error messages. |
| `HomeDialog` | Type | Defines the structure for various dialog types, such as 'new' or 'delete' requests. |
| `HomeService` | Class | Manages the state and operations for the projects hub. |
| `load()` | Method | Fetches the current list of projects from the backend API and updates the internal state. |
| `loadTemplates()` | Method | Fetches the available project templates from the backend API. |
| `find(id: string \| null \| undefined)` | Method | Retrieves a specific `ProjectResponse` object by its ID from the currently loaded projects. |
| `setSort(sort: ProjectSort)` | Method | Updates the sorting preference for the project list and persists this preference. |
| `setView(view: ProjectView)` | Method | Updates the display view preference for the project list and persists this preference. |
| `create(name: string, template: string, description?: string)` | Method | Creates a new project via the API, adds it to the local state, and notifies the user. |
| `update(project: ProjectResponse, changes: UpdateProjectRequest)` | Method | Persists changes (name, description, status, settings) to an existing project via the API. |
| `setArchived(project: ProjectResponse, archived: boolean)` | Method | Changes the archived status of a project and updates the local state accordingly. |
| `setStartScene(project: ProjectResponse, sceneId: string \| null, sceneName?: string)` | Method | Sets or clears the default starting scene for a project. |
| `refresh(project: ProjectResponse)` | Method | Re-fetches the latest data for a specific project from the backend to ensure state accuracy. |
| `remove(project: ProjectResponse)` | Method | Deletes a project and all associated assets from the backend and local state. |
| `duplicate(project: ProjectResponse)` | Method | Creates a copy of an existing project, handling naming conflicts, and updates the state. |
| `exportZip(project: ProjectResponse)` | Method | Triggers the download of the entire project as a `.omega.zip` file. |
| `importZip(file: File)` | Method | Imports a new project from a provided `.zip` file, updating the state and opening the project. |
| `openProjectPage(project: ProjectResponse)` | Method | Navigates the router to the main page view for the specified project. |
| `openCodeEditor(project: ProjectResponse)` | Method | Navigates the router to the code editor view for the specified project. |
| `openScene(project: ProjectResponse, sceneId: string)` | Method | Navigates the router to a specific scene within a project. |
| `openInEditor(project: ProjectResponse)` | Method | Determines the appropriate scene (last opened, start scene, or default) and navigates the user to the editor for that scene. |
| `listScenes(project: ProjectResponse)` | Method | Fetches all assets of type 'Scene' associated with a given project ID. |
| `createScene(project: ProjectResponse, name: string, existing: AssetResponse[])` | Method | Creates a new, empty scene file within the project's dedicated scenes folder on the backend. |
| `renameScene(project: ProjectResponse, scene: AssetResponse, name: string)` | Method | Renames an existing scene asset within the project. |
| `duplicateScene(project: ProjectResponse, scene: AssetResponse, all: AssetResponse[])` | Method | Creates a copy of an existing scene asset, handling naming conflicts. |
| `trashScene(project: ProjectResponse, scene: AssetResponse)` | Method | Deletes a scene asset, moving it to the project's trash bin. |
| `notify(text: string, type?: HomeNotice['type'])` | Method | Displays a transient notification message to the user. |
| `fail(err: unknown, fallback: string)` | Method | Logs an error and displays a user-facing error notification. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service maintains several reactive state variables (Signals) representing the current list of projects, loading status, and user preferences. Core logic involves asynchronous orchestration: fetching data via `ProjectService` and `AssetService`, applying filtering and sorting logic using utility functions like `sortProjects` and `filterProjects`, and managing state updates via `projects.update()`. Scene creation involves generating a default scene object, serializing it, and uploading it as a file asset.
- **Side Effects:** The code interacts heavily with external systems: it calls the network via `ProjectService` and `AssetService` methods (network I/O), reads/writes to `localStorage` to persist user preferences, and manipulates the browser's `window.location` via `Router` for navigation.
- **Error Handling:** Errors from API calls are caught, logged to the console, and translated into user-friendly messages using `errorMessage` from [editor/components/asset-explorer/assets-explorer.service.md], which are then displayed via the `notify` method.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `omega.home` — Key used in `localStorage` to persist user preferences (sort order and view mode).

**Module Dependencies:**
- **Standard/External:** `rxjs`, `localStorage`, `document` (DOM manipulation for file download).
- **Internal:** [ProjectService](/app/components/home/home.service.ts), [AssetService](/app/components/home/home.service.ts), [ProjectResponse](/app/components/home/home.service.ts), [ProjectTemplate](/app/components/home/home.service.ts), [AssetResponse](/app/components/home/home.service.ts), [EngineAssetType](/editor/models/asset-types.md), [createDefaultScene](/editor/scene/default-scene.md), [errorMessage](/editor/components/asset-explorer/assets-explorer.service.md).
