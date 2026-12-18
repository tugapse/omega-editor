# Environment Settings (`environment.ts`)

This file defines the static configuration object containing runtime settings for the application, such as the environment mode and API endpoint URL.

## Look here to
- Change the application's operational mode from development to production.
- Update the base URL for API calls when the API is not on the same origin.
- Determine the current environment status within the application logic.

## Not here
No relevant external dependencies or complex logic are defined in this file.

## How it works
Definitions only: no runtime flow. The file exports a constant object, `environment`, which holds the static configuration values.

## Changing it
### Switching to Production Mode
1. Set `environment.production` to `true` in `environment.ts`.
2. Ensure any downstream services relying on this flag are configured to handle production behavior.

### Setting a Custom API URL
1. Update the `apiUrl` property within the `environment` object in `environment.ts`.
2. Verify that all components consuming this configuration correctly handle the new URL.

## Contracts & pitfalls
- The `apiUrl` is currently an empty string (`''`) and assumes the API is on the same origin unless explicitly changed.
- The `production` flag defaults to `false`.

## Configuration
environment.production: Controls whether the application runs in production mode (default: false).
environment.apiUrl: Controls the base URL for API requests (default: '').
