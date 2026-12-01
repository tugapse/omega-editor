## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ProjectService** | [app/api/services/project.service.ts](/app/api/services/project.service.ts) |

This service encapsulates all the necessary logic for interacting with the backend API endpoints related to project management. Its primary responsibility is to abstract HTTP requests, allowing other parts of the application to perform CRUD operations (Create, Read, Update, Delete) on projects, manage project templates, and handle specialized actions like exporting or importing project files.

This component functions as a dedicated service layer within the application architecture. It utilizes dependency injection to access `HttpClient` and the base API URL defined in [../api-url.token](/../api-url.token.md). It relies heavily on data models defined in [../models/omega-api.models.md](/../models/omega-api.models.md) to structure requests and interpret responses.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `createProject(payload: CreateProjectRequest): Observable<ProjectResponse>` | Method | Creates a new project by sending a POST request to the projects endpoint. |
| `listTemplates(): Observable<ProjectTemplate[]>` | Method | Fetches a list of available project templates via a GET request. |
| `listProjects(): Observable<ProjectResponse[]>` | Method | Retrieves an array of all projects accessible to the current user. |
| `getProjectById(projectId: string): Observable<ProjectResponse>` | Method | Fetches the details of a single project using its unique ID. |
| `getProjectAssets(projectId: string): Observable<ProjectAssetIndexResponse>` | Method | Retrieves the asset index metadata for a specified project. |
| `updateProject(projectId: string, payload: UpdateProjectRequest): Observable<ProjectResponse>` | Method | Partially updates the metadata of an existing project using a PATCH request. |
| `duplicateProject(projectId: string, name?: string): Observable<ProjectResponse>` | Method | Creates a copy of an existing project, optionally allowing a new name. |
| `exportProject(projectId: string): Observable<Blob>` | Method | Exports the entire project content as a binary Blob (ZIP archive). |
| `importProject(file: File, name?: string): Observable<ProjectResponse>` | Method | Imports a new project from a provided file (Blob/File object). |
| `getTemplatePreview(templateId: string): Observable<Blob>` | Method | Retrieves a preview image (Blob) for a specific project template. |
| `getThumbnail(projectId: string): Observable<Blob>` | Method | Retrieves the thumbnail image (Blob) for a specific project. |
| `markOpened(projectId: string, sceneId: string): Observable<ProjectResponse>` | Method | Notifies the API that a specific scene within a project has been opened. |
| `deleteProject(projectId: string): Observable<MessageResponse>` | Method | Deletes a project and all its associated data via a DELETE request. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service primarily acts as a wrapper around `HttpClient` methods (`post`, `get`, `patch`, `delete`). It constructs specific API URLs by combining the base `apiUrl` with resource paths (e.g., `/projects/{projectId}`). Methods like `importProject` manually construct a `FormData` object to handle file uploads.
- **Side Effects:** The code explicitly interacts with the network via `HttpClient` for all methods, resulting in external API calls.
- **Error Handling:** No explicit `try...catch` blocks are present in the service methods; error handling is expected to be managed by the calling components subscribing to the returned `Observable`s.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `API_URL` — Stores the base URL for the backend API service.

**Module Dependencies:**
- **Standard/External:** `HttpClient`, `Observable`, `inject`, `Injectable` (Angular core dependencies).
- **Internal:** [../api-url.token.md](/../api-url.token.md), [../models/omega-api.models.md](/../models/omega-api.models.md)