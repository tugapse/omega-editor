## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| HealthService | [app/api/services/health.service.ts](/app/api/services/health.service.ts) |

This component is responsible for encapsulating the logic required to perform system health checks against a configured API endpoint. Its primary function is to provide a standardized way to query the service status, abstracting away the underlying HTTP request mechanism from consumers.

As a service, it acts as a dedicated layer within the application's service architecture. It utilizes dependency injection to access the `HttpClient` and the configured base URL (`API_URL`), allowing other parts of the application to reliably check the operational status of the backend system without needing direct knowledge of HTTP implementation details.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| checkHealth() | Method | Executes a GET request to the `/health` endpoint of the configured API URL and returns an Observable containing the `HealthStatusResponse`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `checkHealth` method constructs the full URL by appending `/health` to the injected `apiUrl` and uses the injected `HttpClient` to perform an HTTP GET request, expecting a `HealthStatusResponse` object as the response body.
- **Side Effects:** Interacts with the network via `HttpClient` to make an external API call.
- **Error Handling:** No explicit error handling (try/catch) is implemented within the service method; errors will propagate through the returned `Observable`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`, `rxjs`
- **Internal:** [../api-url.token](/app/api/services/api-url.token.md), [../models/omega-api.models](/app/models/omega-api.models.md)