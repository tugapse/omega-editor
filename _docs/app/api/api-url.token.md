## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| API_URL | [app/api/api-url.token.ts](/app/api/api-url.token.ts) |

This component defines an Angular `InjectionToken` named `API_URL`. Its primary responsibility is to act as a configuration hook, allowing the application to decouple the base URL of the Omega API from the service logic itself. By using this token, developers can inject the specific API endpoint address into any service or component that requires it.

This token serves as a crucial piece of the application's configuration layer. It facilitates environment-specific configuration management, enabling the application to seamlessly switch between different backend endpoints (e.g., local development servers versus production servers) without requiring code changes in the consuming services, such as those found in [some_service.md](/some_service.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| API_URL | InjectionToken | An injection token used to provide the base URL string for the Omega API via Angular's dependency injection system. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component instantiates `InjectionToken` with the key `'app.api.url'`, creating a strongly typed mechanism for configuration injection.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None