## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| UserService | [src/app/api/services/user.service.ts](/src/app/api/services/user.service.ts) |

This service is responsible for encapsulating all business logic related to interacting with the authenticated user's profile and preferences via a remote API. Its primary responsibility is to abstract the HTTP communication layer, providing strongly-typed methods for retrieving and modifying user data.

It functions as a dedicated service layer component within the application architecture. It utilizes the injected `HttpClient` to perform network requests against endpoints defined by `API_URL`, ensuring that data access logic is centralized and decoupled from presentation layers like UI components or controllers.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `getMe()` | Method | Retrieves the authenticated user's profile by making a GET request to `/users/me`. Returns an `Observable<UserResponse>`. |
| `updateMe(payload: UpdateUserRequest)` | Method | Partially updates the user's profile by making a PATCH request to `/users/me`. Accepts an `UpdateUserRequest` payload and returns an `Observable<UserResponse>`. |
| `getPreferences()` | Method | Retrieves the user's current preferences by making a GET request to `/users/me/preferences`. Returns an `Observable<UserPreferences>`. |
| `updatePreferences(payload: UserPreferences)` | Method | Fully replaces the user's preferences by making a PUT request to `/users/me/preferences`. Accepts a `UserPreferences` payload and returns an `Observable<UserPreferences>`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses dependency injection to obtain instances of `HttpClient` and `API_URL`. It constructs specific API endpoints based on the injected URL and then delegates the actual request execution (GET, PATCH, PUT) to the `HttpClient` methods, mapping the responses to the defined model types (`UserResponse`, `UserPreferences`).
- **Side Effects:** Interacts with the network via `HttpClient` to perform CRUD operations against the backend API.
- **Error Handling:** No explicit error handling (e.g., `catchError`) is implemented within the service methods; errors from the HTTP calls will propagate through the returned `Observable`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `API_URL` — The base URL for the backend API, sourced from `../api-url.token`.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`, `rxjs`
- **Internal:** [../models/omega-api.models](/src/app/models/omega-api.models.md), [../api-url.token](/src/app/api-url.token.md)