## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AuthInterceptor | /app/api/auth.interceptor.ts |

This component serves as an HTTP interceptor within the application, responsible for automatically injecting authentication tokens into outgoing HTTP requests. Its primary duty is to ensure that all API calls carry the necessary `Authorization: Bearer <token>` header, thereby authenticating requests against the backend services.

It functions as a critical piece of the application's networking layer, sitting between the service calls and the actual HTTP client. It integrates with the [AuthService](/app/api/services/auth.service.md) to retrieve the token and utilizes the [Router](/app/api/router.md) to manage session state changes upon receiving specific error responses.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `AuthInterceptor` | Class | Implements `HttpInterceptor`. Handles token injection and global 401 error interception. |
| `intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>>` | Method | Intercepts the request, clones it to add the Authorization header if a token exists, and pipes the response through error handling logic. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The interceptor checks for an authentication token using `this.authService.getToken()`. If found, it clones the incoming `HttpRequest` and sets the `Authorization` header. It then handles the response stream using `catchError`, specifically checking for HTTP status code 401. If 401 is detected, it clears the local session via `this.authService.clearLocalSession()` and redirects the user to the login route using `this.router.navigate(['/login'])`.
- **Side Effects:** Interacts with the network (by handling the HTTP response stream), modifies external state (by calling `clearLocalSession` on `AuthService`), and navigates the application state (by calling `router.navigate`).
- **Error Handling:** Catches `HttpErrorResponse`. If the status is 401, it triggers a session clear and navigation. Otherwise, it re-throws the original error using `throwError(() => error)` to allow downstream services to handle the error.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`, `rxjs`
- **Internal:** [AuthService](/app/api/services/auth.service.md), [Router](/app/api/router.md)
