## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AuthService | [src/app/api/services/auth.service.ts](/src/app/api/services/auth.service.ts) |

This service is responsible for encapsulating all business logic related to user authentication within the application. Its primary responsibility is to manage the lifecycle of user sessions, including registration, login, and logout, by interacting with the backend API endpoints. It handles the persistence of authentication tokens locally to maintain user state across sessions.

Architecturally, `AuthService` functions as a dedicated service layer component. It utilizes the injected `HttpClient` to communicate with the API endpoints defined by `API_URL`. It relies on data models imported from [../models/omega-api.models](/src/app/models/omega-api.models.md) and manages session state via `localStorage`, which is critical for components like the [AuthGuard](/src/app/guards/auth.guard.md) to determine user access.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| register | Method | Registers a new user by sending registration data to the API. Returns an Observable of `UserResponse`. |
| login | Method | Logs in an existing user. Upon success, it stores the returned `accessToken` in `localStorage`. Returns an Observable of `LoginResponse`. |
| logout | Method | Initiates the logout process by calling the API and subsequently clearing the local session. Returns an Observable of `MessageResponse`. |
| getToken | Method | Retrieves the authentication token stored in `localStorage`. Returns the token string or `null`. |
| isLoggedIn | Method | Checks the current authentication status by verifying the presence of a token in `localStorage`. Returns a boolean. |
| clearLocalSession | Method | Removes the authentication token from `localStorage`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses Angular's `inject` mechanism to obtain `HttpClient` and `API_URL`. Authentication flows are implemented via HTTP POST requests to specific `/auth` sub-routes. Token handling involves asynchronous operations managed by RxJS Observables, specifically using the `tap` operator to execute side effects (like setting or clearing `localStorage`) immediately after a successful API response.
- **Side Effects:** Interacts with the network via `HttpClient` for all API calls. Mutates external/global state by reading from and writing to `localStorage` (via `getToken`, `login`, and `clearLocalSession`).
- **Error Handling:** The `login` and `logout` methods rely on the underlying `HttpClient` and RxJS pipeline to handle network errors, though specific application-level error catching is not implemented within this service definition.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`, `rxjs`
- **Internal:** [../models/omega-api.models](/src/app/models/omega-api.models.md), [../api-url.token](/src/app/api-url.token.ts)