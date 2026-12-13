# AuthService (`src/app/api/services/auth.service.ts`)

This service manages all user authentication flows, including registration, login, and logout, interacting with the backend API and managing the local session token.

## Look here to
- Implement a new endpoint for user profile retrieval using the existing authentication context.
- Change how the `omega-auth-token` is stored or retrieved in `localStorage`.
- Modify the token handling logic after a successful login response.
- Update the API endpoint path used for authentication operations.

## Not here
- The definition of authentication request/response models: found in `../models/omega-api.models`.
- The base URL for the API: defined in `../api-url.token`.
- The mechanism that automatically attaches the token to requests: handled by `AuthInterceptor`.

## How it works
### Registering a new user
1. `register(payload)` is called, which uses `this.http.post` to send the `AuthRegisterRequest` to `${this.authUrl}/register`.
2. The resulting `UserResponse` is returned to the caller.

### Logging in a user
1. `login(payload)` is called, which uses `this.http.post` to send the `AuthLoginRequest` to `${this.authUrl}/login`.
2. Upon receiving the `LoginResponse`, the `tap` operator executes, checking for `response.accessToken` and setting it in `localStorage` under the key `omega-auth-token` if `localStorage` is available.
3. The `LoginResponse` is returned.

### Logging out a user
1. `logout(payload)` is called, which sends a `POST` request to `${this.authUrl}/logout`.
2. Upon successful response, the `tap` operator calls `this.clearLocalSession()`, which removes the token from `localStorage`.
3. The `MessageResponse` is returned.

### Checking authentication status
1. `isLoggedIn()` calls `getToken()`, which retrieves the item from `localStorage` using `omega-auth-token`.
2. It returns `true` if the retrieved token is truthy, otherwise `false`.

## Changing it
### Changing the token storage key
1. Modify the `TOKEN_KEY` constant within `AuthService` to the desired new string.
2. Verify that all usages of `this.TOKEN_KEY` in `login`, `logout`, and `getToken` are updated consistently.

### Altering the login success behavior
1. Modify the logic inside the `tap` operator within the `login` method.
2. Adjust how `response.accessToken` is processed or stored (e.g., storing it in session storage instead of local storage, or transforming the data).

## Contracts & pitfalls
- The `login` method relies on the API returning an `accessToken` property on success to store the token.
- `logout` relies on the `AuthInterceptor` to correctly attach the Authorization header for the request to succeed.
- Token persistence is conditional on `typeof localStorage !== 'undefined'`, meaning behavior differs in non-browser environments.
- `isLoggedIn()` only checks for the *presence* of a token, not its *validity* or expiration.

## Configuration
No configuration.
