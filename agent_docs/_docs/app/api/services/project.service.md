## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ProjectService** | [src/app/api/services/project.service.ts](/src/app/api/services/project.service.ts) |

This service is responsible for abstracting and managing all communication between the application and the backend API concerning project entities. Its primary responsibility is to provide a clean, observable interface for CRUD operations—creating, listing, retrieving, updating, and deleting projects—by leveraging HTTP requests.

It functions as a dedicated data access layer within the application architecture. It consumes configuration and HTTP client services to perform network calls, insulating the rest of the application logic from the specifics of API endpoints and request/response serialization, which are defined by models like [ProjectResponse](/src/app/models/omega-api.models.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `createProject(payload: CreateProjectRequest): Observable<ProjectResponse>` | Method | Creates a new project by sending a POST request to the projects endpoint. |
| `listTemplates(): Observable<ProjectTemplate[]>` | Method | Fetches a list of available project templates via a GET request. |
| `listProjects(): Observable<ProjectResponse[]>` | Method | Retrieves an array of all projects accessible to the current user via a GET request. |
| `getProjectById(projectId: string): Observable<ProjectResponse>` | Method | Fetches the details of a single project using its unique ID via a GET request. |
| `getProjectAssets(projectId: string): Observable<ProjectAssetIndexResponse>` | Method | Retrieves the asset index associated with a specific project via a GET request. |
| `updateProject(projectId: string, payload: UpdateProjectRequest): Observable<ProjectResponse>` | Method | Partially updates the metadata of an existing project using a PATCH request. |
| `deleteProject(projectId: string): Observable<MessageResponse>` | Method | Deletes a project and all its associated assets via a DELETE request. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service encapsulates HTTP request logic by constructing specific URLs based on the injected `API_URL` and `projectsUrl`. It maps method calls (e.g., `createProject`) directly to corresponding HTTP verbs (`POST`, `GET`, `PATCH`, `DELETE`) and serializes the input payload before transmission.
- **Side Effects:** Interacts with the network via `HttpClient` to perform all API calls.
- **Error Handling:** No explicit error handling (like `catchError`) is implemented within the service methods; errors from the underlying `HttpClient` Observable will propagate downstream.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `API_URL` — Provides the base URL for all API interactions.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`, `rxjs`
- **Internal:** [../models/omega-api.models.md](/src/app/models/omega-api.models.md), [../api-url.token](/src/app/api-url.token.md)