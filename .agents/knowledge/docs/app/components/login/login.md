# LoginComponent (`src/app/components/login/login.ts`)

This component manages the user interface and logic for submitting credentials to authenticate a user via the login form.

## Look here to
- change the required fields or validation rules for the username or password inputs
- modify the success or failure navigation targets after a successful login
- alter the loading state messages displayed during authentication
- update the error message displayed when `authService.login` fails
- change the initial structure of the `loginForm` FormGroup

## Not here
- the implementation details of the authentication API call: handled by [AuthService](/api/services/auth.service.md).
- how the loading state is managed globally: handled by [LoadingService](/app/services/loading.service.md).
- the translation keys used for error messages: managed by [i18n/i18n.ts](/i18n/i18n.md).

## How it works
### Submitting the login form
1. The user triggers the `login()` method.
2. The code checks if `this.loginForm.valid` is true. If false, nothing happens.
3. If valid, `this.loadingService.show("Authenticating...")` is called to indicate activity.
4. `this.authService.login(this.loginForm.value)` is called, subscribing to the result.
5. On success (`next`), `this.loginError` is cleared, and `this.router.navigate(["/home"])` redirects the user.
6. On failure (`error`), `this.loginError` is set using the error message from the API or a fallback translation, and `this.loadingService.hide()` is called.

## Changing it
### Changing the success navigation target
1. Modify the `next` block within the `login()` method.
2. Change `this.router.navigate(["/home"])` to the desired path.

### Changing the initial form validation
1. Modify the `constructor` method.
2. Adjust the `Validators.required` or add other validators to the `username` or `password` array within `this.fb.group({...})`.

## Contracts & pitfalls
- The `login()` method relies on `this.loginForm.valid` being accurate before initiating the API call.
- The success path assumes the API returns a successful response that triggers the `next` block.
- The error handling relies on `err.error?.message` existing on the error object from `authService.login`.
- The component uses `ChangeDetectionStrategy.Eager`, meaning state changes should be observable via signals or direct property mutation.

## Configuration
No configuration.
