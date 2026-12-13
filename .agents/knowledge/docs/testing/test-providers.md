# test-providers.ts (`src/testing/test-providers.ts`)

This file defines the collection of providers necessary for setting up an Angular testing environment (`TestBed`).

## Look here to
- Configure the HTTP client for testing purposes in `TestBed`.
- Override the `API_URL` during unit tests to point to a specific endpoint.
- Set up the routing configuration for testing components.
- Include custom string extensions in the testing context.

## Not here
- The definition of the `API_URL` token: see [app/api/api-url.token.md](/app/api/api-url.token.md).
- The implementation of string extensions: see [app/extensions/string-extensions.md](/app/extensions/string-extensions.md).
- The specific HTTP client configuration details: see @angular/common/http.

## How it works
### Setting up test providers
1. The `testProviders` array is constructed by combining several provider functions.
2. `provideHttpClient(withXhr())` sets up the HTTP client with XHR capabilities for testing.
3. `provideHttpClientTesting()` enables specific testing utilities for HTTP requests.
4. `provideRouter([])` initializes the router with an empty configuration.
5. An object `{ provide: API_URL, useValue: 'http://localhost:5000/api' }` explicitly overrides the `API_URL` token with a hardcoded value for testing.
6. The array is exported as `testProviders` for use in testing setups.

## Changing it
### Changing the default test API URL
1. Modify the `useValue` within the object providing `API_URL` in `testProviders`.
2. Ensure any components relying on this provider are updated to use the new URL if necessary.

## Contracts & pitfalls
- The `API_URL` provided here is hardcoded to `'http://localhost:5000/api'` and overrides any default configuration.
- The router is initialized with an empty configuration (`[]`), meaning no routes are active by default in tests.

## Configuration
No configuration.
