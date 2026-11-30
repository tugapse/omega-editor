## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **appConfig** | [app/app.config.ts](/app/app.config.ts) |

This component defines the primary configuration object for the Angular application, `appConfig`. Its main responsibility is to bootstrap and configure the core services required for the application to run, including routing, HTTP client functionality, and dependency injection setup. It centralizes the initialization logic for various application features.

This configuration object acts as the entry point for service provision within the application's dependency injection system. It integrates routing via [routes](/app/app.routes.md), sets up network communication using the HTTP client, and injects application-specific values like the base API URL via the `API_URL` token, which is sourced from the [environment](/../environment.ts.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `appConfig` | Object | The main configuration object containing providers for the Angular application. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The configuration object initializes several providers: enabling zone change detection with event coalescing, setting up the router using the defined routes, and configuring the HTTP client to support XHR and interceptors from DI. It also registers `AuthInterceptor` globally and provides the `API_URL` token by combining the environment's API URL with the string '/api'.
- **Side Effects:** Interacts with the network implicitly through the configuration of `provideHttpClient` and the registration of `AuthInterceptor`.
- **Error Handling:** None explicitly defined in the configuration structure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `environment.apiUrl` — The base URL for the application environment, used to construct the full API endpoint.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/router`, `@angular/common/http`.
- **Internal:** [routes](/app/app.routes.md), [AuthInterceptor](/app/api/auth.interceptor.md), [environment](/../environment.ts.md), [API_URL](/app/api/api-url.token.md).