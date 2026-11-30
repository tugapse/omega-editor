## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **API_URL** | [app/api/api-url.token.ts](/app/api/api-url.token.ts) |

This component defines a specific `InjectionToken` used within the Angular framework to hold and provide the base URL for the Omega API. Its primary responsibility is to decouple the application's service logic from hardcoded endpoint strings, allowing the API URL to be configured externally at runtime.

This token serves as a configuration mechanism within the application's dependency injection system. By providing `API_URL` in the application's providers, services can consume this token to dynamically construct API requests, ensuring environment-specific configurations (like development vs. production endpoints) can be managed centrally without modifying core service implementations.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `API_URL` | InjectionToken | An injection token used to provide the string value representing the Omega API base URL. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component instantiates a new `InjectionToken` using the string identifier `'app.api.url'`. This token is designed to hold a value of type `string`.
- **Side Effects:** None. This is a pure definition of a configuration token.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None