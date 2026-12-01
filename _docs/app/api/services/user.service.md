## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| UserService | [src/app/api/services/user.service.ts](/src/app/api/services/user.service.ts) |

This component is responsible for encapsulating all business logic related to interacting with the authenticated user's profile and preferences via the backend API. It abstracts the HTTP communication details, allowing other parts of the application to request user data or modify settings without needing to know the underlying API endpoints or HTTP implementation.

As a service, `UserService` acts as a dedicated data access layer for user-related resources. It utilizes dependency injection to access `HttpClient` and the configured `API_URL`, providing structured methods for retrieving (`getMe`, `getPreferences`) and updating (`updateMe`, `updatePreferences`) user state, which aligns it with the application's service layer pattern.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `getMe()` | Method | Retrieves the authenticated user's profile by making a GET request to `/api/users/me`. Returns an `Observable<UserResponse>`. |
| `updateMe(payload: UpdateUserRequest)` | Method | Partially updates the user's profile by sending a PATCH request to `/api/users/me`. Returns an `Observable<UserResponse>`. |
| `getPreferences()` | Method | Retrieves the user's current preferences by making a GET request to `/api/users/me/preferences`. Returns an `Observable<UserPreferences>`. |
| `updatePreferences(payload: UserPreferences)` | Method | Fully replaces the user's preferences by sending a PUT request to `/api/users/me/preferences`. Returns an `Observable<UserPreferences>`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service initializes by injecting `HttpClient` and the base `API_URL`. It constructs specific endpoints (e.g., `${this.userUrl}/preferences`) and delegates the actual data fetching or modification to the injected `HttpClient` methods (`get`, `patch`, `put`), returning the resulting `Observable`.
- **Side Effects:** Interacts with the network via `HttpClient` to perform HTTP requests (GET, PATCH, PUT).
- **Error Handling:** No explicit error handling (e.g., `catchError`) is implemented within the service methods; errors from the HTTP calls will propagate through the returned `Observable`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `API_URL` — The base URL for the backend API. Injected via `inject(API_URL)`.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`, `rxjs`
- **Internal:** [../models/omega-api.models](/src/app/models/omega-api.models.md)