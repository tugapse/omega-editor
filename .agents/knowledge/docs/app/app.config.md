# app/app.config.ts (`app/app.config.ts`)

This file configures the application providers for Angular, setting up routing, HTTP client capabilities, and defining the base API URL.

## Look here to
- change the global API endpoint used throughout the application
- configure zone change detection behavior for the application
- register or modify HTTP interceptors like `AuthInterceptor`
- update the routing structure used by the application

## Not here
- the definition of application routes: found in [app/app.routes.md](/src/app/app.routes.md)
- the environment-specific configuration values: found in [environment.md](/src/environment.md)
- the implementation details of the `AuthInterceptor`: found in [app/api/auth.interceptor.md](/src/app/api/auth.interceptor.md)

## How it works
### Application Initialization Flow
1. The `appConfig` object is created, containing an array of providers.
2. `provideZoneChangeDetection({ eventCoalescing: true })` is registered to manage change detection.
3. `provideRouter(routes)` initializes the application router using routes defined in `routes`.
4. `provideHttpClient(withXhr(), withInterceptorsFromDi())` sets up the HTTP client, enabling XHR and interceptor support.
5. An entry is added to register `AuthInterceptor` via `HTTP_INTERCEPTORS` to apply authentication logic to HTTP requests.
6. A provider for `API_URL` is set: it uses `environment.apiUrl` if present, otherwise it constructs the URL using `appUrl('api')`.

## Changing it
### Modifying the Base API URL
1. Update the logic within the provider for `API_URL` in `appConfig` to use a different source or calculation.
2. Ensure that if `environment.apiUrl` is used, it correctly points to the intended backend service.
3. Verify that the fallback logic using `appUrl('api')` correctly resolves the path relative to `<base href>`.

### Changing Zone Change Detection
1. Modify the options passed to `provideZoneChangeDetection` within `appConfig`.
2. If `eventCoalescing` needs to be disabled, change the value to `false`.

## Contracts & pitfalls
- The `AuthInterceptor` must correctly implement the `HTTP_INTERCEPTORS` contract for the application to function correctly.
- The `API_URL` provider relies on the presence of `environment.apiUrl` or the correct resolution of `appUrl('api')` to prevent incorrect API calls.
- The application relies on `provideRouter(routes)` being called with a valid route configuration.

## Configuration
- `environment.apiUrl`: Controls the base URL for the API if it is explicitly set in the environment configuration. Default when unset: The URL derived from `appUrl('api')`.
