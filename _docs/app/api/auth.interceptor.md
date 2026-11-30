## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AuthInterceptor | [app/api/auth.interceptor.ts](/app/api/auth.interceptor.ts) |

This component acts as an HTTP interceptor within the Angular application, responsible for automatically injecting the user's authentication token into outgoing HTTP requests. Its primary function is to ensure that all API calls are properly authorized by attaching the `Authorization: Bearer <token>` header, thereby managing session state for authenticated requests.

Architecturally, `AuthInterceptor` sits within the HTTP client layer, mediating between the application services and the backend API. It leverages the `AuthService` to retrieve the token and the `Router` to handle navigation logic when authentication fails, specifically when a 401 Unauthorized response is received from the server.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| AuthInterceptor | Class | Implements `HttpInterceptor`. Injects `AuthService` and `Router` to manage token injection and unauthorized error handling. |
| intercept | Method | Intercepts an outgoing HTTP request. It clones the request to add the Authorization header if a token exists, handles the response stream, and redirects to `/login` upon receiving a 401 status code. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The interceptor checks for an authentication token via `this.authService.getToken()`. If present, it clones the incoming `HttpRequest` and sets the `Authorization` header. It then pipes the resulting observable through `catchError` to inspect HTTP errors. If the error status is 401, it calls `this.authService.clearLocalSession()` and navigates the user via `this.router.navigate(['/login'])`.
- **Side Effects:** Interacts with the network (by handling the response stream), mutates external state (by calling `this.authService.clearLocalSession()`), and performs navigation via `this.router.navigate()`.
- **Error Handling:** It specifically catches `HttpErrorResponse` objects. If the status is 401, it triggers a session clear and redirection. Otherwise, it re-throws the original error using `throwError(() => error)` to allow downstream components to handle the error.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`, `rxjs`.
- **Internal:** [./services/auth.service](/app/api/auth.service.md), [./router](/app/router.md)