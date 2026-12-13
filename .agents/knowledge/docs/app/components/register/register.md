# RegisterComponent (`src/app/components/register/register.ts`)

This component handles the user registration form, managing input validation, submission to the authentication service, and displaying success or error states.

## Look here to
- How do I update the username/password length validation rules?
- Where is the logic to handle a successful registration and redirect the user?
- How can I customize the error messages returned from the `AuthService`?
- How is the form state managed when the user tries to submit an invalid form?

## Not here
- The definition of the authentication endpoint itself: handled by `AuthService` ([../../api/services/auth.service.md](/ai/components/register/register.md)).
- The internationalization string keys: managed by `scoped` from ([../../../i18n/i18n.md](/ai/i18n/i18n.md)).
- The routing mechanism for navigating after success: handled by `Router` ([@angular/router]).

## How it works
### Submitting the Registration Form
1. The user interacts with the form, triggering the `register()` method.
2. The method first checks if `registerForm` is valid and if `submitting` is false; otherwise, it marks all fields as touched and exits.
3. `registerError` is cleared, and `submitting` is set to true.
4. `authService.register(this.registerForm.value)` is called, subscribing to the response.
5. On success (`next`), `submitting` is set to false, `registerSuccess` is set, and after a 2000ms timeout, `router.navigate(['/login'])` is called.
6. On error (`error`), `submitting` is set to false, and `extractErrors(err)` is called to populate `registerError`.

### Extracting API Errors
1. `extractErrors` receives an `HttpErrorResponse`.
2. If `err.status === 0`, it returns a list containing the 'api_unreachable' translation.
3. It checks the error body for structured errors (`body?.errors`), flattening and mapping them to strings if found.
4. If structured errors are absent, it checks for `body?.detail`, `body?.message`, or `body?.title` as strings, returning the first one found.
5. As a fallback, it returns a list containing the 'registration_failed' translation using the HTTP status.

## Changing it
### Updating Validation Rules
1. Modify the constants `USERNAME_PATTERN`, `USERNAME_MIN`, `USERNAME_MAX`, `PASSWORD_MIN`, or `PASSWORD_MAX` at the top of the file.
2. Ensure these constants are synchronized with the API's `AuthController (register)` as noted in the file header.
3. No other files need to change unless the API contract changes.

### Changing Success/Error Handling Logic
1. Modify the `next` callback within `register()` to change the success message or the navigation target (`router.navigate`).
2. Modify the `error` callback within `register()` to change how `extractErrors` is called or how the resulting errors are handled.
3. If the error extraction logic needs modification, update the `extractErrors` method.

## Contracts & pitfalls
- The `register()` method relies on `AuthService.register()` returning an observable that resolves on success or errors on failure.
- The `extractErrors` method assumes specific error body structures (`{ errors: {...} }`, `{ detail: string }`, `{ message: string }`, `{ title: string }`) for successful parsing; deviations will result in a generic failure message.
- The component relies on `ChangeDetectionStrategy.Eager` for immediate updates.
- The username pattern (`USERNAME_PATTERN`) must match the API's expected format exactly.

## Configuration
No configuration.
