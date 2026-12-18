# test-providers.ts (`src/testing/test-providers.ts`)

This file exports an array of Angular providers necessary to configure the application for use within testing environments like TestBed.

## Look here to
- Configure the HTTP client to use the testing backend for API calls.
- Set up the Angular router for testing purposes.
- Override the application's API URL specifically for testing scenarios.

## Not here
- The definition of the API URL token: found in [app/api/api-url.token.md](/app/api/api-url.token.md).
- Custom string extension methods: found in [app/extensions/string-extensions.md](/app/extensions/string-extensions.md).
- Global environment settings: found in [environment.md](/environment.md).

## How it works
### Configuring Test Providers
1. The `testProviders` array is constructed, starting with `provideHttpClient(withXhr())` to enable HTTP client functionality with XHR support.
2. `provideHttpClientTesting()` is added to enable the specific testing utilities for the HTTP client.
3. `provideRouter([])` is included to initialize the router without any specific routes defined in this test context.
4. An object `{ provide: API_URL, useValue: 'http://localhost:5000/api' }` is added to explicitly set the `API_URL` token value to a hardcoded testing endpoint.

## Changing it
### Changing the Test API Endpoint
1. Modify the `useValue` in the object `{ provide: API_URL, useValue: 'http://localhost:5000/api' }` within `testProviders` to point to the desired mock API server.
2. Ensure that any component relying on `API_URL` correctly consumes this provider when running tests.

## Contracts & pitfalls
- The `API_URL` provider is hardcoded to `'http://localhost:5000/api'` in this file; changing this value directly affects all tests using this provider.
- The router is initialized with an empty array (`provideRouter([])`), meaning no routing logic is active unless overridden elsewhere in the test setup.

## Configuration
No configuration.
