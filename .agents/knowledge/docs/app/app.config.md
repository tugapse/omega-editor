# app/app.config.ts (`app/app.config.ts`)

This file configures the core services for the Angular application, including routing, HTTP client setup, and registering necessary request interceptors and API URL providers.

## Look here to
- How to configure the application's base API endpoint using `API_URL`.
- Where to register custom HTTP interceptors like `AuthInterceptor` or `RequestLimitInterceptor`.
- How to enable event coalescing for performance in zone change detection.
- Which routes are loaded by default for the application.

## Not here
- The definition of the application routes themselves ([app/app.routes.md](/app/app.routes.md)).
- The specific logic inside the `AuthInterceptor` or `RequestLimitInterceptor` ([./api/auth.interceptor.md](/app/api/auth.interceptor.md) or [./api/request-limit.interceptor.md](/app/api/request-limit.interceptor.md)).
- The environment-specific values used for configuration ([environment.md](/environment.md)).

## How it works
### Application Initialization Flow
1. The `appConfig` object is instantiated, providing a list of providers.
2. `provideZoneChangeDetection({ eventCoalescing: true })` sets up performance optimization for change detection.
3. `provideRouter(routes)` initializes the application router using the routes defined in `routes`.
4. `provideHttpClient(withXhr(), withInterceptorsFromDi())` configures the HTTP client, enabling XHR and DI-based interceptors.
5. `AuthInterceptor` is registered as an HTTP interceptor using `HTTP_INTERCEPTORS`.
6. `RequestLimitInterceptor` is registered as a subsequent HTTP interceptor using `HTTP_INTERCEPTORS`.
7. `API_URL` is provided, setting the base URL to either `environment.apiUrl + '/api'` or a path derived from `AppUrl.to('api')`.

## Changing it
### Changing the Base API URL
1. Modify the logic within the provider for `API_URL` in `appConfig` to change the fallback URL construction if `environment.apiUrl` is not set.
2. Ensure that `AppUrl.to('api')` correctly resolves the desired path if the environment variable is absent.

### Adding a New HTTP Interceptor
1. Create the new interceptor class (e.g., `NewInterceptor`).
2. Add a new provider object to the `providers` array in `appConfig` using `HTTP_INTERCEPTORS`, specifying `useClass: NewInterceptor` and `multi: true`.
3. Determine the correct placement in the `providers` array relative to existing interceptors based on execution order (e.g., before or after `RequestLimitInterceptor`).

## Contracts & pitfalls
- The order of interceptors in the `providers` array is critical; `RequestLimitInterceptor` is intentionally placed last to gate requests before they are sent.
- The `API_URL` provider relies on `environment.apiUrl` being correctly set in `environment.ts` for the preferred behavior.
- `provideHttpClient` requires `withInterceptorsFromDi()` to function correctly with class-based interceptors.

## Configuration
- `environment.apiUrl`: Controls the base URL for API requests when present; defaults to a path derived from `AppUrl.to('api')` if unset.
