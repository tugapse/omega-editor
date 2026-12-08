## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AuthService | /app/api/services/auth.service.ts |

This component is responsible for encapsulating all client-side logic related to user authentication within the application. Its primary responsibility is to manage the lifecycle of user sessions, including registration of new users, handling login credentials, and executing logout procedures via API calls. It abstracts the complexities of HTTP communication and token management away from other parts of the application.

The `AuthService` acts as a dedicated service layer component within the application architecture. It utilizes the `HttpClient` to communicate with the backend API endpoints defined in `../api-url.token`. It interacts with data models defined in `../models/omega-api.models` to structure requests and process responses, providing methods like `isLoggedIn()` that other components, such as route guards, can consume.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `register(payload: AuthRegisterRequest): Observable<UserResponse>` | Method | Registers a new user by sending registration data to the `/register` endpoint. Returns an Observable of the created `UserResponse`. |
| `login(payload: AuthLoginRequest): Observable<LoginResponse>` | Method | Authenticates an existing user. Upon successful response, it stores the received access token in `localStorage`. Returns an Observable of the `LoginResponse`. |
| `logout(payload: AuthLogoutRequest = {}): Observable<MessageResponse>` | Method | Initiates the logout process by calling the `/logout` endpoint and subsequently clears the local session. Returns an Observable of the `MessageResponse`. |
| `getToken(): string | null` | Method | Retrieves the authentication token stored in `localStorage` using the predefined key. Returns the token string or `null`. |
| `isLoggedIn(): boolean` | Method | Checks the current authentication status by verifying if a token exists in `localStorage`. Returns `true` if logged in, `false` otherwise. |
| `clearLocalSession(): void` | Method | Explicitly removes the authentication token from `localStorage`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses Angular's `HttpClient` to perform standard HTTP POST requests to specific API endpoints (`/register`, `/login`, `/logout`). Token storage upon successful login is managed within the `login` method's `tap` operator, writing the `accessToken` to `localStorage`. The `logout` method ensures local session clearing occurs after the API call succeeds.
- **Side Effects:** The code explicitly interacts with the browser's `localStorage` API for reading and writing the authentication token. It also performs network requests via `HttpClient`.
- **Error Handling:** The `login` and `logout` methods rely on the underlying RxJS stream handling; specific exception catching is not implemented within the service methods themselves, relying on the consumer to handle observable errors.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `API_URL` — The base URL for the API endpoints. It is injected and used to construct the full API path.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/common/http`
- **Internal:** [../models/omega-api.models](/app/api/services/auth.service.md) (Note: This dependency is inferred from the import structure but the manifest only lists the current file. Assuming `omega-api.models` is a dependency module.)
