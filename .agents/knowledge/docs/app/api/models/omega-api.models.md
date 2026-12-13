# Omega API Models (`src/app/api/models/omega-api.models.ts`)

This file defines the TypeScript interfaces and types that structure the data payloads for various API requests and responses across the application.

## Look here to
- Define the structure for a user's preferences (`UserPreferences`).
- Determine the expected input for user registration (`AuthRegisterRequest`).
- Specify the data structure returned when fetching a complete user profile (`UserResponse`).
- Model the data sent when creating a new project (`CreateProjectRequest`).
- Define the structure of a project's metadata returned by the API (`ProjectResponse`).
- Specify the types for asset conflict resolution during uploads (`UploadConflictMode`).

## Not here
- The actual logic for handling API requests or routing: this is defined in handlers/controllers.
- The implementation details of authentication tokens: defined in `main.ts` or related auth modules.
- System-wide environment settings: referenced via `environment.ts`.

## How it works
Definitions only: no runtime flow. This file serves as a centralized repository of data contracts, defining the shape of data exchanged between the client and the server for operations like authentication, user management, and project/asset manipulation.

## Changing it
### Modifying a Request Payload
1. Update the relevant interface (e.g., `AuthLoginRequest`).
2. Ensure the corresponding API endpoint handler is updated to expect the new fields.
3. Verify that the client consuming this API is updated to send the new structure.

### Changing a Response Structure
1. Update the relevant response interface (e.g., `ProjectResponse`).
2. Update the service or controller responsible for generating this response to populate the new fields.
3. If the change affects serialization, ensure downstream consumers are compatible.

## Contracts & pitfalls
- This file is auto-generated; manual modification is strongly discouraged.
- `CreateProjectRequest.name` must adhere to 1-100 characters.
- `CreateProjectRequest.settings.version` must match the regex `^\d+\.\d+\.\d+$`.
- `ProjectResponse.status` must be one of 'active', 'archived', or 'maintenance'.
- `AssetTypeName` is derived from file extensions and must match one of the defined string literals.

## Configuration
No configuration.
