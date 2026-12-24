# LoginComponent (`src/app/components/login/login.ts`)

This component manages the user interface and logic for submitting credentials to authenticate a user via a reactive form.

## Look here to
- How to trigger the authentication process from the login form
- Where to modify the default redirect path after successful login
- How to display or clear the `loginError` signal after an authentication attempt
- What fields are required in the `loginForm` (username/password)

## Not here
- The implementation details of the authentication API call: handled by `AuthService` ([app/services/auth.service.md](/app/services/auth.service.md)).
- The mechanism for showing/hiding loading indicators: handled by `LoadingService` ([app/services/loading.service.md](/app/services/loading.service.md)).
- The translation keys used for error messages: managed by `scoped` from `i18n/i18n.ts` ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Submitting Login Credentials
1. The user interacts with the form, which is bound to `this.loginForm`.
2. `login()` is called, which first checks `this.loginForm.valid`.
3. If valid, `this.loadingService.show("Authenticating...")` is called.
4. `this.authService.login(this.loginForm.value)` is called, which returns an Observable.
5. The Observable is subscribed to, and `finalize` ensures `this.loadingService.hide()` runs regardless of success or failure.
6. On `next` (success): `this.loginError` is cleared, and the router checks for a `returnUrl` query parameter; it navigates to that URL if valid, otherwise it navigates to `/home`.
7. On `error`: `this.loginError` is set using the error message from the API response or a default translated error.

## Changing it
### Changing the default post-login route
1. Modify the `else` block within the `next` handler of the `login()` method.
2. Change `this.router.navigate(["/home"]);` to the desired default path.

### Modifying required login fields
1. Update the `this.fb.group` definition in the `constructor()`.
2. Add or modify entries in the object passed to `this.fb.group()` to change validation rules or field names.

## Contracts & pitfalls
- The `login()` method assumes that if `this.loginForm.valid` is true, the form data is ready for `this.authService.login()`.
- The redirection logic relies on `this.route.snapshot.queryParamMap.get("returnUrl")` being a string starting with `/` and not starting with `//`.
- The `loginError` signal must be explicitly set to `null` upon successful authentication to clear previous errors.

## Configuration
No configuration.
