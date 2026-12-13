# HealthService (`app/api/services/health.service.ts`)

This service provides the functionality to check the operational status of the backend system via a dedicated health endpoint.

## Look here to
- How do I call the health check endpoint without authentication?
- Where is the base URL for the health check API located?
- How is the response structure for a health check defined?

## Not here
- The definition of the `HealthStatusResponse` model is in [../models/omega-api.models.md](/app/api/models/omega-api.models.md).
- The base API URL configuration is managed by `API_URL` in [../api-url.token.md](/app/api/services/api-url.token.md).

## How it works
### Checking System Health
1. `checkHealth()` is called, which uses the injected `HttpClient` to perform a GET request.
2. The request targets the URL formed by concatenating the injected `apiUrl` and the `/health` path.
3. The result is returned as an `Observable<HealthStatusResponse>`.

## Changing it
### Changing the Health Endpoint Path
1. Modify the string literal `/health` within the `checkHealth()` method in `app/api/services/health.service.ts`.
2. Ensure the `HealthStatusResponse` model in [../models/omega-api.models.md](/app/api/models/omega-api.models.md) is updated to match any new response fields.

## Contracts & pitfalls
- The `checkHealth()` method assumes the endpoint at `${this.apiUrl}/health` is publicly accessible and requires no authentication token.
- The service relies on the `API_URL` injection providing a valid, reachable base URL.

## Configuration
No configuration.
