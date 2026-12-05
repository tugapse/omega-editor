## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **authGuard** | [guards/auth.guard.ts](/guards/auth.guard.ts) |

This component implements a route guard responsible for enforcing authentication checks before allowing navigation to protected routes. Its primary responsibility is to determine the user's logged-in status using the injected `AuthService` and either permit access or redirect the user to the login page.

This guard functions as a gatekeeper within the application's routing system. It integrates with the routing mechanism to ensure that only authenticated users can access specific parts of the application, relying on the state managed by [AuthService](/app/api/services/auth.service.md) to make its authorization decision.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `authGuard` | Function | A `CanActivateFn` that checks authentication status. Returns `true` if authenticated, or a `UrlTree` redirecting to `/login` otherwise. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The function injects `AuthService` and `Router`. It calls `authService.isLoggedIn()`. If true, it returns `true`; otherwise, it returns a `UrlTree` parsed for the `/login` route.
- **Side Effects:** Interacts with the routing system by potentially redirecting the user via `router.parseUrl('/login')`.
- **Error Handling:** No explicit exception handling is present; relies on the underlying services to manage state correctly.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/router`
- **Internal:** [AuthService](/app/api/services/auth.service.md)
