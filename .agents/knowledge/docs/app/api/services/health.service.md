## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| HealthService | [app/api/services/health.service.ts](/app/api/services/health.service.ts) |

This component is responsible for providing a standardized interface to check the operational status of the backend system. Its primary responsibility is to encapsulate the HTTP request logic required to query the system's health endpoint, ensuring that the application can reliably determine if dependent services are available.

It functions as a dedicated service layer component within the application architecture. It utilizes the `HttpClient` to communicate with the API endpoint defined in [../api-url.token](/app/api/services/api-url.token.md), and it returns data conforming to the structure defined in [../models/omega-api.models](/app/api/services/models/omega-api.models.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `checkHealth()` | Method | Executes a GET request to the `/health` endpoint of the configured API URL and returns an Observable containing the `HealthStatusResponse`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `checkHealth` method constructs the full API URL by concatenating the base URL provided by `API_URL` with the `/health` path. It then uses the injected `HttpClient` to perform a GET request, expecting the response to be parsed as a `HealthStatusResponse`.
- **Side Effects:** Interacts with the network by making an HTTP GET request.
- **Error Handling:** Relies on RxJS/HttpClient mechanisms to handle network errors, which will propagate through the returned Observable.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`, `rxjs`
- **Internal:** [../api-url.token](/app/api/services/api-url.token.md), [../models/omega-api.models](/app/api/services/models/omega-api.models.md)
