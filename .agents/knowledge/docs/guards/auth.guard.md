# AuthGuard (`guards/auth.guard.ts`)

This file implements a route guard that intercepts navigation attempts to ensure the user is authenticated before allowing access to a route.

## Look here to
- implement a different authentication check logic within the guard
- change the redirect destination when a user is not logged in
- modify how the `AuthService` is accessed within the guard
- determine if a specific route requires authentication checks

## Not here
- the core logic for determining if a user is logged in ([app/api/services/auth.service.md]).
- the definition of the `/login` route or its associated components.

## How it works
### Route Activation Check
1. The `authGuard` function is executed when a route is activated.
2. It injects `AuthService` and `Router`.
3. It calls `authService.isLoggedIn()`.
4. If `isLoggedIn()` returns true, the guard returns `true`, allowing navigation.
5. If `isLoggedIn()` returns false, the guard returns `router.parseUrl('/login')`, redirecting the user to the login page.

## Changing it
### Changing the Redirect Path
1. Modify the return statement in `authGuard` to use a different URL tree: `return router.parseUrl('/new-login-path');`.
2. Ensure the new path is correctly configured in the application routing setup.

## Contracts & pitfalls
- The guard relies entirely on `authService.isLoggedIn()` returning the correct state.
- If `AuthService` fails to initialize or throws an error, the guard's behavior is undefined by this file.
- The guard strictly enforces redirection to `/login` upon failure; there is no mechanism for alternative failure handling here.

## Configuration
No configuration.
