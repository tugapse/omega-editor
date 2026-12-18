# AuthService (`src/app/api/services/auth.service.ts`)

This service manages all HTTP interactions for user authentication, including registration, login, and logout, and handles the local storage of the authentication token.

## Look here to
- How do I register a new user using the backend API?
- Where is the logic that automatically saves the JWT token after a successful login?
- How can I programmatically force a user logout and clear the local session?
- What is the mechanism used to check if a user is currently authenticated?
- Where is the token retrieved from local storage for use by interceptors?

## Not here
- The specific structure of the request/response bodies: defined in `../models/omega-api.models`.
- The base URL configuration: sourced from `../api-url.token` via `API_URL`.
- The interceptor logic that consumes the token: handled by the `AuthInterceptor` (implied).

## How it works
### Registering a new user
1. Call `register(payload)` which executes an HTTP POST request to `${this.authUrl}/register` using the provided `AuthRegisterRequest` payload.
2. The Observable emits the resulting `UserResponse` upon success.

### Logging in a user
1. Call `login(payload)` which executes an HTTP POST request to `${this.authUrl}/login` using the provided `AuthLoginRequest` payload.
2. Upon successful response, the `tap` operator executes, extracting `response.accessToken` and storing it in `localStorage` under the key `omega-auth-token`.
3. The Observable emits the `LoginResponse`.

### Logging out a user
1. Call `logout(payload)` which executes an HTTP POST request to `${this.authUrl}/logout` using the provided `AuthLogoutRequest` payload.
2. Upon successful API response, the `tap` operator calls `this.clearLocalSession()`, which removes the token from `localStorage`.
3. The Observable emits the `MessageResponse`.

### Retrieving and Checking Session State
1. `getToken()` reads the value associated with `omega-auth-token` from `localStorage` if it exists.
2. `isLoggedIn()` calls `getToken()` and returns the boolean result of checking for a truthy value.
3. `clearLocalSession()` removes the item associated with `omega-auth-token` from `localStorage`.

## Changing it
### Modifying the token storage key
1. Change the value of `this.TOKEN_KEY` within `AuthService`.
2. Ensure any consuming code (like `AuthInterceptor` or `AuthGuard`) is updated to use the new key.

### Changing the API endpoint path
1. Modify the base URL construction by adjusting the logic that combines `this.apiUrl` and `/auth` in `this.authUrl`.
2. Verify that all methods (`register`, `login`, `logout`) correctly point to the new endpoint structure.

## Contracts & pitfalls
- The `login` method assumes the successful response body contains an `accessToken` property that is a string.
- The `logout` method relies on the `AuthInterceptor` to correctly attach the `Authorization` header for the request to `/logout`.
- Token storage and retrieval are strictly dependent on the availability and functionality of `localStorage` (checked via `typeof localStorage !== 'undefined'`).
- `clearLocalSession` is called both explicitly by `logout` and implicitly by the `AuthInterceptor` upon receiving a 401 error.

## Configuration
No configuration.
