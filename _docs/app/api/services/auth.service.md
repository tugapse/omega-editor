## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AuthService** | [src/app/api/services/auth.service.ts](/src/app/api/services/auth.service.ts) |

This service is responsible for encapsulating all business logic related to user authentication within the application. It handles the core operations of user registration, logging in, and logging out by communicating with the backend API endpoints. Its primary responsibility is to manage the lifecycle of the user's session token.

This component functions as a dedicated service layer within the application architecture. It utilizes Angular's `HttpClient` to interact with the API defined by `API_URL` and manages the persistence of the authentication token using `localStorage`. It interacts with data models defined in [../models/omega-api.models](/src/app/models/omega-api.models.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `register(payload: AuthRegisterRequest): Observable<UserResponse>` | Method | Registers a new user by sending registration data to the `/register` endpoint. |
| `login(payload: AuthLoginRequest): Observable<LoginResponse>` | Method | Authenticates a user, storing the received `accessToken` in `localStorage` upon successful response. |
| `logout(payload: AuthLogoutRequest = {}): Observable<MessageResponse>` | Method | Initiates the logout process by calling the `/logout` endpoint and subsequently clearing the local session. |
| `getToken(): string | null` | Method | Retrieves the stored authentication token from `localStorage`, returning `null` if it is not present or if `localStorage` is unavailable. |
| `isLoggedIn(): boolean` | Method | Checks the current authentication status by verifying the existence of a stored token via `getToken()`. |
| `clearLocalSession(): void` | Method | Removes the authentication token from `localStorage`, effectively logging the user out client-side. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service abstracts HTTP requests for authentication actions. The `login` method specifically implements a side effect within its RxJS pipeline (`tap`) to persist the `accessToken` received from the server into `localStorage` using the `TOKEN_KEY`. The `logout` method chains the API call with a subsequent call to `clearLocalSession()`.
- **Side Effects:** Interacts with the network via `HttpClient` for all API calls. Mutates external/global state by reading from and writing to `localStorage` for token persistence.
- **Error Handling:** The service relies on the underlying `HttpClient` and RxJS operators. The `login` method includes a check (`typeof localStorage !== 'undefined'`) to prevent runtime errors if the environment lacks `localStorage`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `API_URL` — Provides the base URL for the API endpoints.

**Module Dependencies:**
- **Standard/External:** `HttpClient`, `Observable`, `tap` (from RxJS).
- **Internal:** [../models/omega-api.models](/src/app/models/omega-api.models.md), [../api-url.token](/src/app/api-url.token.ts).