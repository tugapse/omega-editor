# Environment Configuration (`src/environment.ts`)

This file defines the global runtime configuration object, `environment`, which dictates operational modes and API endpoint locations for the application.

## Look here to
- Set the application to production mode
- Configure the `apiUrl` for external service communication
- Determine the current operational environment state

## Not here
No relevant external dependencies are referenced in this file.

## How it works
Definitions only: no runtime flow. The file exports a constant object, `environment`, which holds static configuration values.

## Changing it
### Setting Production Mode
1. Modify the `production` boolean within the `environment` object to `true`.
2. Ensure any dependent services are configured to handle production endpoints.

### Updating API Endpoint
1. Change the empty string value of `apiUrl` in the `environment` object to the correct base URL.
2. Verify that all calling components correctly utilize this updated `apiUrl`.

## Contracts & pitfalls
- The `apiUrl` is expected to be an empty string if the API resides on the same origin as the editor.
- The `production` flag dictates the application's operational context.

## Configuration
- `production`: Boolean, controls whether the application runs in production mode. Default is `false`.
- `apiUrl`: String, controls the base URL for the API endpoint. Default is `''`.
