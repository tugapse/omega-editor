# UserBarComponent (`app/components/user-bar/user-bar.component.ts`)

This component displays UI elements related to the current user, including user information, theme, and language selection, and manages fetching the logged-in user's profile.

## Look here to
- How do I trigger a user logout and navigate to the login page?
- Where is the logic to fetch the current user's profile data upon component load?
- How can I check if the user is currently authenticated within this component?
- What is the translation scope used for the user bar elements?

## Not here
- The implementation details of authentication state management: handled by [AuthService](/api/services/auth.service.md).
- The logic for selecting the UI theme: handled by [ThemeSelector](/editor/shell/theme-selector/theme-selector.md).
- The language selection mechanism: handled by [LanguageSelector](/editor/shell/language-selector/language-selector.md).

## How it works
### Component Initialization Flow
1. The component initializes, receiving `AuthService`, `UserService`, and `Router` via the constructor.
2. In `ngOnInit`, `isLoggedIn()` is called to check authentication status via `authService.isLoggedIn()`.
3. If `isLoggedIn()` returns true, `userService.getMe()` is called.
4. Upon successful response from `getMe()`, the returned `UserResponse` populates the component's `user` property.
5. If `getMe()` returns an error, `authService.logout()` is called to handle invalid tokens.

### User Logout Flow
1. `onLogout()` is called, which subscribes to `authService.logout()`.
2. Upon successful logout subscription, the component sets `this.user = undefined`.
3. The component then programmatically navigates to the '/login' route using `router.navigate(['/login'])`.

## Changing it
### Modifying User Data Fetching Logic
1. Modify the subscription logic within `ngOnInit` to handle specific user data errors instead of just calling `authService.logout()`.
2. Ensure the error handling logic aligns with the expected contract of `UserService.getMe()`.

### Changing Logout Navigation Target
1. Update the `this.router.navigate(['/login'])` call within `onLogout()` to point to a different route.
2. Verify that the `AuthService.logout()` subscription completes before navigation occurs.

## Contracts & pitfalls
- The component relies on `authService.isLoggedIn()` providing an accurate, up-to-date authentication status.
- If `userService.getMe()` fails, the component immediately calls `authService.logout()`, which might trigger side effects in other parts of the application.
- The `onLogout` method relies on the successful completion of `authService.logout()` before navigation occurs.
- The component uses `ChangeDetectionStrategy.Eager`, meaning changes to `this.user` will be immediately reflected without explicit change detection triggers.

## Configuration
No configuration.
