# AuthInterceptor (`app/api/auth.interceptor.ts`)

This file implements an Angular HTTP Interceptor responsible for injecting authentication tokens into outgoing requests and automatically redirecting the user upon receiving a 401 Unauthorized response.

## Look here to
- How to modify the token injection logic for outgoing HTTP requests
- Where to change the path used for redirecting after a 401 error
- How to handle or override the 401 error redirection behavior
- Where the authentication token is retrieved from the current session
- How to clear the local session upon receiving a 401 status code

## Not here
- The definition of the authentication token retrieval mechanism: handled by `AuthService` ([./services/auth.service.md]).
- The navigation target for login: defined by the route configuration used by `Router` ([./router.md] - *inferred dependency*).
- The core HTTP request handling logic: managed by `HttpHandler`.

## How it works
### Intercepting and Tokenizing Requests
1. The `intercept` method receives the `request` and `next` handler.
2. It retrieves the authentication token using `this.authService.getToken()`.
3. If a `token` exists, a `clonedRequest` is created by cloning the original request and setting the `Authorization: Bearer <token>` header.
4. `next.handle(clonedRequest)` executes the request chain.
5. The resulting Observable is piped through `catchError`.
6. If the error status is `401`, `this.authService.clearLocalSession()` is called, and `this.router.navigate(['/login'])` redirects the user.
7. Regardless of the 401 handling, `throwError(() => error)` ensures the error is passed downstream to the caller.

## Changing it
### Modifying Token Header Format
1. Locate the `if (token)` block within `intercept`.
2. Change the header setting from `Authorization: Bearer ${token}` to the desired format.
3. Ensure `AuthService.getToken()` returns the expected raw token string.

### Changing the 401 Redirect Target
1. Locate the `if (error.status === 401)` block within `catchError`.
2. Modify the navigation path in `this.router.navigate(['/login'])` to the new required route.

## Contracts & pitfalls
- The interceptor assumes that any 401 response signifies an expired or invalid session that requires immediate redirection to `/login`.
- The `AuthService.clearLocalSession()` method must correctly invalidate the session state when called.
- The error stream must be correctly handled downstream; the interceptor always re-throws the error after potential redirection.

## Configuration
No configuration.
