## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| OmegaApiModels | [app/api/models/omega-api.models.ts](/app/api/models/omega-api.models.ts) |

This component serves as a centralized definition repository for all data structures, schemas, and types used across the Omega API. Its primary responsibility is to enforce strict type contracts for data exchanged between the client and the server, covering user authentication, project management, asset handling, and system health checks.

It functions as the core data model layer of the application. It defines the expected payloads for incoming requests (e.g., [AuthRegisterRequest](/app/api/models/omega-api.models.ts)) and the structure of outgoing responses (e.g., [UserResponse](/app/api/models/omega-api.models.ts)). This separation ensures that the business logic components, such as those found in [main.ts](/main.md), interact with predictable, well-defined data shapes.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `UserPreferences` | Interface | Represents user-configurable preferences, including theme and notification settings. |
| `AuthRegisterRequest` | Interface | Payload for user registration, requiring username, email, and password. |
| `AuthLoginRequest` | Interface | Payload for user login, requiring username and password. |
| `AuthLogoutRequest` | Interface | Payload for user logout; currently an empty type definition. |
| `UpdateUserRequest` | Interface | Payload for updating a user's profile, allowing optional updates to username or email. |
| `CreateProjectRequest` | Interface | Payload for creating a new project, requiring a name and allowing optional settings and template selection. |
| `ProjectTemplate` | Interface | Defines the structure of a project template available for creation. |
| `UpdateProjectRequest` | Interface | Payload for updating an existing project, allowing changes to name, description, status, or settings. |
| `UpdateAssetRequest` | Interface | Payload for updating asset metadata, specifying virtual path and conflict resolution mode. |
| `AssetTypeName` | Type | Enumeration defining the possible types of assets (e.g., 'code', 'image', 'scene'). |
| `UploadConflictMode` | Type | Enumeration defining how to handle path conflicts during asset uploads ('replace', 'rename', 'fail'). |
| `UpdateAssetTextRequest` | Interface | Payload for updating the text content of an asset. |
| `SceneData` | Interface | A generic type representing structured JSON data for a scene asset. |
| `UserResponse` | Interface | The complete object returned upon successful user retrieval, including preferences and timestamps. |
| `ProjectResponse` | Interface | The comprehensive metadata and settings object returned for a project. |
| `ProjectStats` | Interface | Contains aggregated statistics for a project, such as asset count and size. |
| `AssetResponse` | Interface | Represents a single asset within a project, including metadata like SHA256 and paths. |
| `ProjectAssetIndexResponse` | Interface | Aggregated response containing all assets and folders for a specific project. |
| `LoginResponse` | Interface | The response object containing authentication tokens upon successful login. |
| `HealthStatusResponse` | Interface | Response structure indicating the operational health status of the system. |
| `MessageResponse` | Interface | A generic structure for returning status or informational messages from the API. |

## 3. Implementation Details & Side Effects
- **Core Logic:** This file contains no executable logic; it is purely a collection of TypeScript interfaces and types used for data serialization and validation across the API boundary.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.
