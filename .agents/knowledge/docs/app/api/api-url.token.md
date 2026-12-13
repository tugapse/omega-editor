# API_URL (`app/api/api-url.token.ts`)

This file defines the `API_URL` injection token used to configure the base URL for the Omega API within the application's dependency injection system.

## Look here to
- How do I inject the API base URL into a service?
- Where is the default API URL configured for the application?
- How can I override the API URL for a specific environment?

## Not here
- The actual implementation of the API services that consume this URL (check related service files).
- The specific environment configuration values (see [environment.md](/environment.md)).

## How it works
Definitions only: no runtime flow. This file defines the `API_URL` token, which is a mechanism for providing a string value representing the API base URL via Angular's dependency injection.

## Changing it
### Changing the API URL value
1. Modify the `providers` array in the module where services are configured.
2. Provide the new URL using `{ provide: API_URL, useValue: 'new_url' }`.

## Contracts & pitfalls
- The value provided via `API_URL` must be a valid string representing a reachable API endpoint.
- Consumers of this token rely on the value being present in the DI configuration.

## Configuration
No configuration.
