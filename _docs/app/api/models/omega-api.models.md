## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **omega-api.models.ts** | [app/api/models/omega-api.models.ts](/app/api/models/omega-api.models.ts) |

This component serves as a centralized definition repository for all data structures, payloads, and responses used across the Omega API. Its primary responsibility is to enforce strict type safety for data exchanged between the client and the backend services, ensuring consistency across various API endpoints like authentication, user management, and project handling.

It functions as the core data modeling layer of the application. By defining interfaces such as [UserPreferences](/app/api/models/omega-api.models.ts) and [ProjectResponse](/app/api/models/omega-api.models.ts), it dictates the shape of requests (e.g., [AuthRegisterRequest](/app/api/models/omega-api.models.ts)) and responses, thereby acting as the contract definition for the entire service layer.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `UserPreferences` | Interface | Represents user-configurable preferences, including theme, notification status, and editor settings. |
| `AuthRegisterRequest` | Interface | Defines the payload required for a user registration request (`POST /api/auth/register`). |
| `AuthLoginRequest` | Interface | Defines the payload required for a user login request (`POST /api/auth/login`). |
| `AuthLogoutRequest` | Interface | Defines the payload for a user logout request (`POST /api/auth/logout`). |
| `UpdateUserRequest` | Interface | Defines the payload for updating a user's profile (`PATCH /api/users/me`). |
| `CreateProjectRequest` | Interface | Defines the payload for creating a new project (`POST /api/projects`), including name, description, and optional settings. |
| `ProjectTemplate` | Interface | Represents a template available for starting new projects, retrieved via `GET /api/project-templates`. |
| `UpdateProjectRequest` | Interface | Defines the payload for updating an existing project (`PATCH /api/projects/{project_id}`). |
| `UpdateAssetRequest` | Interface | Defines the payload for updating an asset's metadata, including conflict resolution strategy. |
| `AssetTypeName` | Type | Enumerates the possible types of assets recognized by the API (`code`, `image`, `audio`, etc.). |
| `UploadConflictMode` | Type | Enumerates how the system should handle path conflicts during an upload (`replace`, `rename`, `fail`). |
| `UpdateAssetTextRequest` | Interface | Defines the payload for updating the text content of a specific asset (`PUT /api/projects/{project_id}/assets/{asset_id}/text`). |
| `SceneData` | Interface | A generic type representing structured JSON data for a scene asset. |
| `UserResponse` | Interface | The comprehensive object returned when retrieving a full user profile. |
| `ProjectResponse` | Interface | The full metadata object returned for a project, including status, settings, and statistics. |
| `ProjectStats` | Interface | Contains aggregated metrics for a project, such as scene count, asset count, and size. |
| `AssetResponse` | Interface | Represents a single asset within a project, including its metadata, paths, and storage details. |
| `ProjectAssetIndexResponse` | Interface | An aggregated response providing a list of all assets and folders for a given project. |
| `LoginResponse` | Interface | The response object containing authentication tokens upon successful login. |
| `HealthStatusResponse` | Interface | The response object indicating the operational health status of the system. |
| `MessageResponse` | Interface | A generic response structure used to convey success or informational messages. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None