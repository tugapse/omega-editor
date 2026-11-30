## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **omega-api.models.ts** | [app/api/models/omega-api.models.ts](/app/api/models/omega-api.models.ts) |

This component serves as a centralized repository for defining the data structures (schemas) used across the Omega API. Its primary responsibility is to enforce strict type contracts for all incoming request payloads, outgoing response bodies, and internal data representations, ensuring data consistency throughout the system.

It functions as the core data modeling layer for the API, providing the blueprints for entities such as `UserResponse`, `ProjectResponse`, and various request types like `AuthRegisterRequest`. This layer interfaces directly with the service and controller layers, which consume these defined types to validate and structure data flow, often referencing other models like [UserPreferences](/app/api/models/omega-api.models.ts.md) when constructing responses.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `UserPreferences` | Interface | Represents user-configurable settings including theme, notification status, and editor configurations. |
| `AuthRegisterRequest` | Interface | Defines the required payload for a user registration request (`POST /api/auth/register`). |
| `AuthLoginRequest` | Interface | Defines the required payload for a user login request (`POST /api/auth/login`). |
| `AuthLogoutRequest` | Interface | Defines the payload for a user logout request (`POST /api/auth/logout`). |
| `UpdateUserRequest` | Interface | Defines the optional fields for updating a user's profile (`PATCH /api/users/me`). |
| `CreateProjectRequest` | Interface | Defines the payload for creating a new project, including name, description, and optional settings. |
| `ProjectTemplate` | Interface | Represents a template available for starting new projects, retrieved via `GET /api/project-templates`. |
| `UpdateProjectRequest` | Interface | Defines the optional fields for modifying an existing project's metadata or settings (`PATCH /api/projects/{project_id}`). |
| `UpdateAssetRequest` | Interface | Defines the optional fields for updating an asset's metadata, such as its virtual path or type. |
| `UpdateAssetTextRequest` | Interface | Defines the payload containing the new text content for an asset (`PUT /api/projects/{project_id}/assets/{asset_id}/text`). |
| `SceneData` | Interface | A generic type representing structured JSON data for a scene asset. |
| `UserResponse` | Interface | The complete data structure returned when retrieving a user profile. |
| `ProjectResponse` | Interface | The complete data structure representing a project, including its status and settings. |
| `AssetResponse` | Interface | The complete data structure representing a single asset within a project. |
| `ProjectAssetIndexResponse` | Interface | Aggregates all assets for a project, providing total counts and the list of assets. |
| `LoginResponse` | Interface | The response object returned upon successful authentication, containing tokens. |
| `HealthStatusResponse` | Interface | The structure returned by the system health check endpoint (`GET /health`). |
| `MessageResponse` | Interface | A generic structure used to return success or informational messages from API endpoints. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None