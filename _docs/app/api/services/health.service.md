## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| HealthService | [app/api/services/health.service.ts](/app/api/services/health.service.ts) |

This component is responsible for encapsulating the logic required to perform system health checks against a remote API endpoint. Its primary responsibility is to provide a standardized, observable method for querying the operational status of the backend service.

It functions as a dedicated service layer within the application architecture. It utilizes dependency injection to access the `HttpClient` for network communication and the `API_URL` configuration, allowing it to interact with external resources defined in [../api-url.token](/app/api/services/api-url.token.md) and return data conforming to the [HealthStatusResponse](/app/api/models/omega-api.models.md) model.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| checkHealth | Method | Executes an HTTP GET request to the `/health` endpoint of the configured API URL, returning an Observable of `HealthStatusResponse`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `checkHealth` method constructs a full URL by appending `/health` to the injected `apiUrl` and then uses the injected `HttpClient` to perform a GET request, expecting the response to be parsed as a `HealthStatusResponse`.
- **Side Effects:** Interacts with the network via `HttpClient.get()`.
- **Error Handling:** No explicit error handling (e.g., `catchError`) is implemented in the provided code; network errors will propagate through the returned Observable.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`, `rxjs`
- **Internal:** [../api-url.token](/app/api/services/api-url.token.md), [../models/omega-api.models.md](/app/api/models/omega-api.models.md)