# RegisterComponent (`src/app/components/register/register.ts`)

This component manages the user interface and logic for submitting new user registration data via the authentication service.

## Look here to
- How to enforce or change the username/password length validation rules?
- Where is the logic to handle API errors during registration submission?
- How to trigger the navigation to the login page after successful registration?
- Where can I check if a specific form field is showing an error message?

## Not here
- The definition of the authentication service itself: handled by [../../api/services/auth.service.md](/src/app/api/services/auth.service.md).
- The structure of internationalization keys: handled by [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Submitting Registration Form
1. The user interacts with the form, triggering the `register()` method.
2. The method first checks if `registerForm` is invalid or if `submitting` is true; if so, it marks all fields as touched and exits.
3. `registerError` is cleared, and `submitting` is set to true.
4. `authService.register(this.registerForm.value)` is called, subscribing to the result.
5. On successful response (`next`): `submitting` is set to false, `registerSuccess` is set, and after a 2000ms timeout, `router.navigate(['/login'])` is called.
6. On error (`error`): `submitting` is set to false, and `extractErrors(err)` is called to populate `registerError`.

### Extracting API Errors
1. `extractErrors(err)` checks if `err.status` is 0 (API unreachable), returning a predefined unreachable error message if true.
2. If not status 0, it checks `err.error` for structured errors:
    a. If `body.errors` exists and is an object, it flattens and maps its values to strings.
    b. Otherwise, it checks for `body.detail` (string), then `body.message` (string), then `body.title` (string).
3. If none of the specific error structures match, it returns a generic failure message using `tr('error.registration_failed', { status: err.status })`.

## Changing it
### Adjusting Username Validation Rules
1. Modify the constant values `USERNAME_MIN`, `USERNAME_MAX`, or `USERNAME_PATTERN` at the top of the file.
2. If the API contract changes, ensure the `USERNAME_PATTERN` remains synchronized with the backend's `AuthController (register)`.

### Modifying Error Handling Logic
1. Change the logic inside `extractErrors(err)` to handle new backend error structures.
2. If a new error structure is added, ensure the appropriate fallback message is provided via the internationalization system (`tr`).

## Contracts & pitfalls
- The `register()` method relies on `this.registerForm.invalid` being the definitive check for client-side validation before calling the service.
- `extractErrors` assumes that if `err.status === 0`, the API is unreachable, and this specific message must be shown.
- The success flow relies on a fixed 2000ms delay before navigating to `/login`.
- The `USERNAME_PATTERN` must remain in sync with the API's `AuthController (register)`.

## Configuration
No configuration.
