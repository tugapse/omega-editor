## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| UserService | /app/api/services/user.service.ts |

This component is responsible for abstracting and managing all interactions with the backend API related to the currently authenticated user. Its primary responsibility is to provide a clean, service-oriented interface for fetching, updating, and retrieving specific data points belonging to the user, such as their profile details and personal preferences.

It functions as a dedicated service layer within the application's architecture. It relies on the `HttpClient` to execute HTTP requests against endpoints defined by `API_URL`, effectively acting as the controller/service boundary between the application logic and the external RESTful API.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `getMe()` | Method | Retrieves the authenticated user's profile by making a GET request to `/api/users/me`. Returns an `Observable<UserResponse>`. |
| `updateMe(payload: UpdateUserRequest)` | Method | Partially updates the user's profile by making a PATCH request to `/api/users/me`. Accepts an `UpdateUserRequest` payload and returns an `Observable<UserResponse>`. |
| `getPreferences()` | Method | Retrieves the user's current preferences by making a GET request to `/api/users/me/preferences`. Returns an `Observable<UserPreferences>`. |
| `updatePreferences(payload: UserPreferences)` | Method | Fully replaces the user's preferences by making a PUT request to `/api/users/me/preferences`. Accepts a `UserPreferences` payload and returns an `Observable<UserPreferences>`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service utilizes dependency injection to obtain an `HttpClient` instance and the base API URL. Each public method constructs the specific endpoint URL (`/users/me` or `/users/me/preferences`) and executes the appropriate HTTP verb (`GET`, `PATCH`, `PUT`) against the backend.
- **Side Effects:** Interacts with the network via `HttpClient` to make external API calls.
- **Error Handling:** Relies on RxJS Observables; error handling for HTTP failures must be managed by the subscribing component/caller.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `API_URL` — The base URL for the backend API. It is injected via dependency injection.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/common/http`
- **Internal:** [../models/omega-api.models](/app/api/services/user.service.md) (Note: Models are imported but not explicitly linked in the manifest structure provided for this file, referencing the relative path structure).
