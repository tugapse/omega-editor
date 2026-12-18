# HealthService (`app/api/services/health.service.ts`)

This service provides methods to query and retrieve the operational status of the backend API endpoint.

## Look here to
- How do I check the current health status of the backend API?
- Where is the base URL for the API defined for health checks?
- How can I modify the endpoint path used for the health check?

## Not here
- The structure of the expected API response: defined in `../models/omega-api.models`.
- The HTTP client implementation details: handled by `@angular/common/http`.

## How it works
### Checking API Health
1. `checkHealth()` is called, which uses the injected `HttpClient` to perform a GET request.
2. The request is directed to the endpoint constructed by concatenating the injected `apiUrl` with `/health`.
3. The result is returned as an `Observable<HealthStatusResponse>`.

## Changing it
### Changing the Health Check Endpoint Path
1. Modify the string literal `/health` within the `checkHealth()` method implementation.
2. If the API URL itself needs to change, update the value provided to `API_URL` in `../api-url.token`.

## Contracts & pitfalls
- The `checkHealth()` method relies on the `HttpClient` successfully completing the request; failure throws an `Error`.
- The returned response must conform to the structure defined in `HealthStatusResponse` from `../models/omega-api.models`.

## Configuration
No configuration.
