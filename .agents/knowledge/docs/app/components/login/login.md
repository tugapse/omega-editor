# LoginComponent (`src/app/components/login/login.ts`)

This component manages the user interface and logic for submitting credentials to authenticate a user via the login form.

## Look here to
- How do I change the default redirect path after successful login?
- Where is the logic to display an error message after failed authentication?
- How can I modify the validation rules for the username or password fields?
- Where is the service responsible for handling the actual login API call?

## Not here
- The definition of the authentication API endpoint: handled by `AuthService` ([app/api/services/auth.service.md](/app/api/services/auth.service.md)).
- The mechanism for showing/hiding loading indicators: handled by `LoadingService` ([app/services/loading.service.md](/app/services/loading.service.md)).
- The translation keys used for error messages: managed by `i18n` ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Submitting the login form
1. The user triggers the `login()` method, which first checks if `this.loginForm.valid` is true.
2. If valid, `this.loadingService.show("Authenticating...")` is called to indicate activity.
3. `this.authService.login(this.loginForm.value)` is called, initiating the authentication subscription.
4. On success (`next`): `this.loginError` is cleared, and the component checks `this.route.snapshot.queryParamMap.get("returnUrl")`. If a valid, absolute URL is present, `this.router.navigateByUrl(returnUrl)` is called; otherwise, `this.router.navigate(["/home"])` is called.
5. On failure (`error`): `this.loginError` is set using the error message from the response or a fallback translation (`tr('error.login_failed')`), and `this.loadingService.hide()` is called.

## Changing it
### Changing the default redirect path
1. Modify the `else` block within the `next` handler of the `authService.login` subscription in `login()`.
2. Update `this.router.navigate(["/home"])` to the desired default path.

### Customizing error message display
1. Modify the `error` callback within the `authService.login` subscription in `login()`.
2. Adjust the fallback message used when `err.error?.message` is absent, potentially using `tr('error.login_failed')` with a different key.

## Contracts & pitfalls
- The `login()` method assumes that if `this.loginForm.valid` is true, the form data structure matches what `AuthService.login` expects.
- The redirection logic relies on `this.route.snapshot.queryParamMap.get("returnUrl")` being a string starting with `/` but not `//` to be considered valid for redirection.
- The component relies on `LoadingService` to correctly manage the state of the loading indicator across asynchronous operations.

## Configuration
No configuration.
