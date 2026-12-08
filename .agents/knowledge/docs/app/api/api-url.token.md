## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| API_URL | [app/api/api-url.token.ts](/app/api/api-url.token.ts) |

This component defines `API_URL`, an Angular `InjectionToken` used to configure the base URL for the Omega API. Its primary responsibility is to decouple the API endpoint configuration from the service logic, allowing the application to easily switch between different environments (like development or production) via dependency injection.

This token serves as a configuration mechanism within the application's dependency injection system. It is intended to be consumed by services that require knowledge of the API's root address, such as those interacting with the backend defined in services that might rely on configuration from [environment.md](/environment.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `API_URL` | InjectionToken | An injection token used to provide the base URL string for the Omega API via Angular's DI system. |

## 3. Implementation Details & Side Effects
- **Core Logic:** Defines a singleton token instance using `new InjectionToken<string>('app.api.url')` to represent a configuration value that will be provided externally.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None
