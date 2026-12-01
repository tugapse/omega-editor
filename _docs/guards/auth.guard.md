## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **authGuard** | [guards/auth.guard.ts](/guards/auth.guard.ts) |

This component implements an Angular route guard responsible for enforcing authentication checks before allowing access to protected routes. Its primary responsibility is to determine the user's logged-in status by querying the `AuthService`. If the user is authenticated, access is granted; otherwise, the guard initiates a redirection to the login page.

Architecturally, this guard acts as a gatekeeper within the application's routing system. It integrates the authentication state provided by the [AuthService](/app/api/services/auth.service.md) to control navigation flow, ensuring that unauthorized users are redirected to the appropriate entry point, which is the login route.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `authGuard` | Function | A `CanActivateFn` that checks authentication status. Returns `true` if logged in, or a `UrlTree` redirecting to `/login` if not. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The guard uses Angular's `inject` function to retrieve instances of `AuthService` and `Router`. It calls `authService.isLoggedIn()`. If this returns true, the guard returns `true`. If false, it constructs and returns a `UrlTree` object representing the `/login` route.
- **Side Effects:** Interacts with the application state via `AuthService` to check login status and uses the `Router` service to trigger navigation/redirection.
- **Error Handling:** No explicit error handling is present; the guard relies on the underlying services to manage their operational states.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/router`
- **Internal:** [AuthService](/app/api/services/auth.service.md)