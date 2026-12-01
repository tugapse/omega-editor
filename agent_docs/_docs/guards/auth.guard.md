## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **authGuard** | [guards/auth.guard.ts](/guards/auth.guard.ts) |

This guard is responsible for enforcing authentication checks on routes within the application. Its primary responsibility is to determine if the currently active user possesses a valid authenticated session. If the user is not logged in, the guard intervenes to prevent access to the protected route.

Architecturally, this component functions as an authorization middleware within the routing system. It leverages the `AuthService` to check the user's login status and uses the `Router` to redirect the user to the designated login page if authentication fails, fitting into the application's routing and security layer.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `authGuard` | CanActivateFn | A route guard function that checks authentication status. Returns `true` if authenticated, or a `UrlTree` redirecting to `/login` otherwise. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The guard injects `AuthService` and `Router`. It calls `authService.isLoggedIn()`. If this returns true, it allows navigation by returning `true`. If false, it returns a `UrlTree` object constructed by parsing the `/login` URL.
- **Side Effects:** Interacts with the application's state via `AuthService` and triggers navigation via `Router`.
- **Error Handling:** No explicit error handling is present; failure to authenticate results in a redirection via `router.parseUrl('/login')`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/router`
- **Internal:** [../app/api/services/auth.service](/../app/api/services/auth.service.md)