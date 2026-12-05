## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ProjectService | /app/api/services/project.service.ts |

This component is responsible for encapsulating all client-side logic related to interacting with the backend API concerning projects. Its primary responsibility is to abstract HTTP requests, allowing other parts of the application to perform CRUD operations (Create, Read, Update, Delete) on project entities without needing direct knowledge of the underlying HTTP endpoints or data serialization.

It functions as a dedicated service layer within the application architecture. It consumes the `HttpClient` and configuration values from `../api-url.token` to manage all communication with the project endpoints, coordinating data flow between the UI/business logic and the remote API resources defined by models like [ProjectResponse](/app/api/services/project.service.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `createProject(payload: CreateProjectRequest): Observable<ProjectResponse>` | Function | Creates a new project by sending a POST request to the project endpoint. |
| `listTemplates(): Observable<ProjectTemplate[]>` | Function | Fetches a list of available project templates via a GET request. |
| `listProjects(): Observable<ProjectResponse[]>` | Function | Retrieves an array of all projects accessible to the current user via a GET request. |
| `getProjectById(projectId: string): Observable<ProjectResponse>` | Function | Fetches the details of a single project using its unique ID. |
| `getProjectAssets(projectId: string): Observable<ProjectAssetIndexResponse>` | Function | Retrieves the asset index metadata for a specified project. |
| `updateProject(projectId: string, payload: UpdateProjectRequest): Observable<ProjectResponse>` | Function | Partially updates the metadata of an existing project via a PATCH request. |
| `duplicateProject(projectId: string, name?: string): Observable<ProjectResponse>` | Function | Creates a copy of an existing project, optionally allowing a new name. |
| `exportProject(projectId: string): Observable<Blob>` | Function | Triggers an export of the project data, returning the result as a Blob. |
| `importProject(file: File, name?: string): Observable<ProjectResponse>` | Function | Imports a project from a local file, sending the file via a multipart/form-data POST request. |
| `getTemplatePreview(templateId: string): Observable<Blob>` | Function | Fetches a preview image (Blob) for a given project template. |
| `getThumbnail(projectId: string): Observable<Blob>` | Function | Fetches the thumbnail image (Blob) associated with a project. |
| `markOpened(projectId: string, sceneId: string): Observable<ProjectResponse>` | Function | Notifies the API that a specific scene within a project has been opened. |
| `deleteProject(projectId: string): Observable<MessageResponse>` | Function | Permanently deletes a project and all its associated assets via a DELETE request. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service utilizes dependency injection for `HttpClient` and `API_URL`. All methods construct specific HTTP requests (POST, GET, PATCH, DELETE) to predefined endpoints relative to the base API URL. Data transformation involves serializing request payloads (e.g., `CreateProjectRequest`) and deserializing responses into strongly typed models (e.g., `ProjectResponse`). File uploads for import are handled by constructing a `FormData` object.
- **Side Effects:** Interacts with the network via `HttpClient` for all API calls.
- **Error Handling:** Relies on RxJS Observables to propagate network errors or HTTP status code failures back to the caller. No explicit try/catch blocks are visible for handling API-level exceptions within the service methods themselves.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `API_URL` — The base URL for the backend API. It is injected from `../api-url.token`.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/common/http`
- **Internal:** [../models/omega-api.models](/app/api/services/project.service.md) (Used for model types)
