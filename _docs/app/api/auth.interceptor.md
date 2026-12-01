## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AuthInterceptor | [app/api/auth.interceptor.ts](/app/api/auth.interceptor.ts) |

This component acts as an HTTP interceptor within the Angular application, responsible for automatically injecting the authentication token into outgoing HTTP requests. Its primary function is to ensure that every request requiring authentication carries the necessary `Authorization: Bearer <token>` header, abstracting token management away from individual service calls.

Architecturally, `AuthInterceptor` sits within the HTTP client pipeline, positioned to modify requests before they reach the backend. It integrates with [AuthService](/app/api/services/auth.service.md) to retrieve the token and with [Router](/app/api/router.md) to handle session invalidation and redirection upon receiving specific error responses.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| AuthInterceptor | Class | Implements `HttpInterceptor`. Intercepts outgoing requests, adds the bearer token if available, and handles 401 Unauthorized errors by clearing the session and navigating to the login page. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `intercept` method first checks for an authentication token via `this.authService.getToken()`. If found, it clones the incoming `HttpRequest` and sets the `Authorization` header. It then passes the request to the next handler. The response stream is piped through `catchError` to inspect for HTTP status code 401. If 401 is detected, it calls `this.authService.clearLocalSession()` and uses `this.router.navigate(['/login'])` before re-throwing the error.
- **Side Effects:** Interacts with the network (by handling HTTP events), mutates external state (by calling `this.authService.clearLocalSession()`), and modifies the application state/navigation flow (by calling `this.router.navigate()`).
- **Error Handling:** It specifically catches `HttpErrorResponse` objects. If the status is 401, it triggers a session clear and navigation redirect. Otherwise, it passes the original error downstream using `throwError(() => error)`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`, `rxjs`
- **Internal:** [AuthService](/app/api/services/auth.service.md), [Router](/app/api/router.md)