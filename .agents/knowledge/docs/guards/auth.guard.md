# AuthGuard (`guards/auth.guard.ts`)

This file implements a route guard that determines if a user is authenticated before allowing navigation to a protected route, redirecting to `/login` otherwise.

## Look here to
- How to enforce authentication on a specific route in the application routing configuration?
- Where is the logic to check if a user is logged in for route protection?
- How to change the redirect destination if authentication fails?

## Not here
- The actual authentication state checking logic: handled by [app/api/services/auth.service.md](/app/api/services/auth.service.md).
- The definition of the `/login` route: handled by the router configuration.

## How it works
### Checking Authentication Status
1. The `authGuard` function is executed when a route is accessed.
2. It injects `AuthService` and `Router`.
3. It calls `authService.isLoggedIn()`.
4. If `authService.isLoggedIn()` returns true, the guard returns `true`, allowing navigation.
5. If `authService.isLoggedIn()` returns false, the guard returns `router.parseUrl('/login')`, triggering a redirect to the login page.

## Changing it
### Changing the Redirect Path
1. Modify the return value in `authGuard` from `router.parseUrl('/login')` to the desired `UrlTree` path.
2. Ensure the target route (`/login`) is correctly defined in the application routing setup.

## Contracts & pitfalls
- The guard relies entirely on `authService.isLoggedIn()` returning the correct, up-to-date authentication status.
- If `AuthService` fails to provide a valid state, this guard will default to redirecting to `/login`.

## Configuration
No configuration.
