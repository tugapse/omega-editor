# app/app.config.ts (`app/app.config.ts`)

This file defines the core configuration object (`appConfig`) for the Angular application, setting up routing, HTTP client services, and registering essential interceptors and API URL providers.

## Look here to
- How do I configure the base URL for API requests, considering environment variables?
- Where is the `AuthInterceptor` registered and how is it applied to HTTP calls?
- How can I modify the application's routing setup?
- How is zone change detection configured for performance optimization?

## Not here
- The specific routes are defined in [app/app.routes.ts](/app/app.routes.md).
- The environment-specific settings are managed in [../environment.ts](/environment.md).
- The logic for constructing the API URL fallback is in [./app-url](/app/app-url.md).

## How it works
### Initializing Application Services
1. The `appConfig` object is initialized, containing a `providers` array.
2. `provideZoneChangeDetection({ eventCoalescing: true })` is called to configure zone change detection for performance.
3. `provideRouter(routes)` is called to inject the application's defined routes.
4. `provideHttpClient(withXhr(), withInterceptorsFromDi())` sets up the HTTP client, enabling XHR and interceptor integration.
5. An object provider registers `AuthInterceptor` against `HTTP_INTERCEPTORS` to handle authentication logic for all requests.
6. A final object provider sets the `API_URL` token: it uses `environment.apiUrl + '/api'` if `environment.apiUrl` is set, otherwise it uses the pathname derived from `AppUrl.to('api')`.

## Changing it
### Changing the API Base URL
1. Modify the logic within the provider for `API_URL` in `appConfig` to change the fallback URL construction.
2. If changing the fallback, ensure `AppUrl` logic in [./app-url](/app/app-url.md) remains consistent with the desired path structure.

### Modifying Interceptor Behavior
1. To change how authentication is handled, modify the implementation of `AuthInterceptor` located at [./api/auth.interceptor.ts](/app/api/auth.interceptor.ts).
2. Ensure the `HTTP_INTERCEPTORS` registration in `appConfig` remains active if the interceptor needs to be applied globally.

## Contracts & pitfalls
- The application relies on `environment.apiUrl` from [../environment.ts](/environment.md) being correctly populated for the primary API URL.
- The `AuthInterceptor` must correctly implement its logic to function as the authentication layer for all HTTP requests.
- The fallback API URL construction relies on the structure provided by `AppUrl.to('api')` from [./app-url](/app/app-url.md).

## Configuration
No configuration.
