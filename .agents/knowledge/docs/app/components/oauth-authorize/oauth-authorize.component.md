# OAuthAuthorizeComponent (`src/app/components/oauth-authorize/oauth-authorize.component.ts`)

This component handles the OAuth 2.1 + PKCE consent page, validating incoming parameters and managing the user approval flow before redirecting.

## Look here to
- determine if the component requires `client_id`, `redirect_uri`, and `code_challenge` from the URL query parameters
- find out how to trigger the user to log in if they are not currently authenticated
- see the logic for fetching client information and determining available scopes via `tokens.getOAuthClient`
- understand the flow for successfully approving OAuth access using `tokens.approveOAuth`
- see how to construct the redirect URL when the user denies access

## Not here
- The definition of the OAuth client structure: handled by `TokenService` methods.
- The mechanism for internationalization: provided by `scoped` from [i18n/i18n.md](/i18n/i18n.md).
- The specific implementation of authentication checks: handled by `AuthService`.

## How it works
### Initialization and Parameter Parsing
1. `ngOnInit` executes: It reads `client_id`, `redirect_uri`, `code_challenge`, `code_challenge_method`, and `state` from `ActivatedRoute` query parameters.
2. It parses the `scope` parameter into an array of `requestedScopes`.
3. It checks for required parameters (`clientId`, `redirectUri`, `codeChallenge`); if missing, it sets an error and exits.
4. It checks `auth.isLoggedIn()`; if false, it sets `loggedIn` to false and exits.
5. If authenticated, it calls `tokens.getOAuthClient(clientId)` to fetch client info.
6. If successful, it sets `clientName` and populates `scopes` (using requested scopes or available scopes, excluding 'projects:delete').
7. If client loading fails, it sets an error.
8. Finally, it sets `loading` to false.

### Approving Access
1. `approve()` is called: It checks if `submitting` is already true to prevent double submission.
2. It sets `submitting` to true and clears any previous error.
3. It calls `tokens.approveOAuth` with the parsed parameters and current scopes.
4. If successful, it redirects the browser using `window.location.assign(res.redirectTo)`.
5. If an error occurs, it sets the error state and resets `submitting` to false.

### Denying Access
1. `deny()` is called: It checks if `redirectUri` is present.
2. If present, it constructs a query string containing `error: 'access_denied'` and appends the `state` if available.
3. It redirects the browser using `window.location.assign` to the constructed URL.

## Changing it
### Modifying Scope Handling
1. Update the logic within `ngOnInit` where `requestedScopes` are derived from the `scope` query parameter.
2. Adjust the scope filtering logic when calling `this.scopes.set()` inside the `try` block to include or exclude specific scopes based on new business rules.

### Altering Redirect Behavior on Denial
1. Modify the `deny()` method to change the default error parameter sent to the redirect URI (e.g., changing `'access_denied'` to a custom error code).
2. If the redirect URI is optional, update the fallback navigation in `deny()` to point to a different default page.

## Contracts & pitfalls
- The component strictly requires `client_id`, `redirect_uri`, and `code_challenge` in the URL query parameters to proceed past initial validation.
- The component relies on `AuthService.isLoggedIn()` returning a definitive state before proceeding to token fetching.
- The `approve()` method relies on `window.location.assign` for final redirection; changes here affect the entire flow's exit point.
- The `scopes` signal defaults to `info.availableScopes` minus `'projects:delete'` if no scopes are explicitly requested in the URL.

## Configuration
No configuration.
