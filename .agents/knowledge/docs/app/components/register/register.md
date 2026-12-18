# RegisterComponent (`src/app/components/register/register.ts`)

This component manages the user registration interface, handling form validation, API submission via `AuthService`, and routing upon success or failure.

## Look here to
- How to validate username/password length and format constraints for registration.
- Where to modify the post-registration redirect path after a successful sign-up.
- How to customize the error messages returned from the backend API during registration.
- Where to check the current submission state (`submitting`) before allowing a new registration attempt.

## Not here
- The definition of the authentication service itself: handled by [AuthService](/src/app/api/services/auth.service.md).
- The internationalization translation keys: managed by [i18n/i18n.ts](/i18n/i18n.md).
- The structure of the registration form template: defined in `./register.html`.

## How it works
### Submitting Registration Form
1. The user triggers registration, calling `register()`.
2. The component checks if `registerForm` is valid and if `submitting()` is false; if not, it marks all fields as touched and exits.
3. `registerError` is cleared, and `submitting` is set to true.
4. `authService.register(this.registerForm.value)` is called, subscribing to the result.
5. On `next` (success): `submitting` is set to false, `registerSuccess` is set, and after a 2000ms timeout, `router.navigate(['/login'])` is executed.
6. On `error` (failure): `submitting` is set to false, and `extractErrors(err)` is called to populate `registerError`.

### Extracting API Errors
1. `extractErrors(err)` checks if `err.status` is 0 (API unreachable), returning a specific error message if true.
2. If status is not 0, it checks `err.error` for structured errors:
    - If `body.errors` exists and is an object, it flattens and returns all values as messages.
    - Otherwise, it checks for `body.detail`, then `body.message`, then `body.title`, returning the first string found.
3. If no specific error structure is found, it returns a generic failure message using `tr('error.registration_failed', { status: err.status })`.

## Changing it
### Adjusting Username Validation Rules
1. Modify the constant values `USERNAME_MIN`, `USERNAME_MAX`, or `USERNAME_PATTERN` at the top of the file.
2. If the API validation rules change, ensure these constants are updated to match the backend expectations.
3. No other files need modification for this change, as the validation logic is self-contained in the constructor.

### Changing Error Message Handling Logic
1. Modify the logic inside `extractErrors(err)` to handle new error structures returned by the API.
2. If a new error structure is expected, ensure the corresponding check (e.g., `if (body?.newField)`) is added, and the appropriate translation key is used.
3. If the API returns a completely new error format, the fallback logic in `extractErrors` must be updated.

## Contracts & pitfalls
- The `register()` method relies on `AuthService.register()` returning an observable that resolves successfully or emits an `HttpErrorResponse`.
- The `extractErrors` method assumes that if `err.status` is 0, the API is unreachable, and it relies on the translation key `tr('error.api_unreachable')`.
- The success flow hardcodes a 2000ms delay before navigating to `/login`.
- The `USERNAME_PATTERN` must remain synchronized with the backend `AuthController (register)` validation rules.

## Configuration
No configuration.
