# AuthInterceptor (`app/api/auth.interceptor.ts`)

This file intercepts all outgoing HTTP requests to inject the authentication token and handles 401 Unauthorized responses by redirecting the user to the login page.

## Look here to
- How to ensure the authentication token is correctly attached to outgoing requests?
- Where is the logic to redirect to `/login` when an API returns a 401 status?
- How can I modify the request cloning process before sending it to the backend?
- How is the local session cleared upon receiving a 401 error?

## Not here
- The definition of the authentication token retrieval: handled by `AuthService` ([./services/auth.service.md]).
- The navigation target for login: defined by the router configuration ([./router.md] - *if available, otherwise omit*).
- The core HTTP request handling chain: managed by `HttpHandler`.

## How it works
### Intercepting and Attaching Token
1. The `intercept` method receives the incoming `request` and the `next` `HttpHandler`.
2. It retrieves the token using `this.authService.getToken()`.
3. If a `token` exists, a `clonedRequest` is created by cloning the original request and setting the `Authorization: Bearer <token>` header.
4. The `next.handle(clonedRequest)` is called, sending the request through the chain.
5. The resulting Observable is piped into `catchError`.
6. If the error status is `401`, `this.authService.clearLocalSession()` is called, and `this.router.navigate(['/login'])` is executed.
7. In all error cases, `throwError(() => error)` ensures the error is passed back to the caller.

## Changing it
### Modifying the Authorization Header Format
1. Locate the `intercept` method in `app/api/auth.interceptor.ts`.
2. Change the header setting from `Authorization: Bearer ${token}` to the desired format.
3. Verify that `AuthService.getToken()` returns the expected string format.

### Changing the Unauthorized Redirect Target
1. Locate the `catchError` block in `app/api/auth.interceptor.ts`.
2. Modify the navigation path from `['/login']` to the new target path.
3. Ensure the `AuthService.clearLocalSession()` call remains in place if session invalidation is required.

## Contracts & pitfalls
- The interceptor assumes `AuthService.getToken()` returns a valid string if a token is present.
- A 401 error triggers immediate session clearing and navigation; this is a hard exit from the request flow.
- The error is always re-thrown (`throwError`) after handling the 401 redirect, meaning downstream services must handle the observable completion/error state correctly.

## Configuration
No configuration.
