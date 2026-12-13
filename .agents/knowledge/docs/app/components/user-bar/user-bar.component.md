# UserBarComponent (app/components/user-bar/user-bar.component.ts)

This component displays user-related information and controls (like logout) in the application's user bar, managing authentication state via injected services.

## Look here to
- How to trigger a user logout and navigate to the login page
- Where to get the current authenticated user's data upon component initialization
- How to check the current login status within the component logic
- How to integrate custom icons or theme/language selectors into the user bar view

## Not here
- The definition of the `UserResponse` model: found in [../../api/models/omega-api.models.ts].
- The implementation details of authentication checks: handled by [../../api/services/auth.service.ts].
- The logic for language selection: detailed in [editor/components/language-selector/language-selector.md].

## How it works
### Initialization Flow
1. The component initializes (`ngOnInit`).
2. It calls `this.isLoggedIn()` to check the authentication status via `authService`.
3. If logged in, it calls `this.userService.getMe()`.
4. On successful response (`next`), the received `user` populates `this.user`.
5. On error (`error`), it calls `this.authService.logout()` to handle invalid tokens.

### Logout Flow
1. A user action triggers `onLogout()`.
2. `this.authService.logout()` is called.
3. Upon successful logout subscription, `this.user` is set to `undefined`.
4. `this.router.navigate(['/login'])` is called to redirect the user.

## Changing it
### Changing the Logout Destination
1. Modify the navigation path within the `onLogout()` method in `UserBarComponent`.
2. If the navigation relies on specific state changes after logout, ensure the template uses `routerLink` instead of relying solely on programmatic navigation.

## Contracts & pitfalls
- The component assumes `AuthService.isLoggedIn()` accurately reflects the current session state.
- If `userService.getMe()` fails, the component immediately calls `authService.logout()`, which handles token invalidation.
- The component relies on `router.navigate(['/login'])` being the correct destination after logout.

## Configuration
No configuration.
