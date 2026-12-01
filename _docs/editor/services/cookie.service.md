## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **CookieService** | [src/editor/services/cookie.service.ts](/src/editor/services/cookie.service.ts) |

This component provides a dedicated service layer for managing HTTP cookies within the application environment. Its primary responsibility is to encapsulate the logic required to set, retrieve, and delete cookies using the browser's `document.cookie` API. This abstraction allows other parts of the application to interact with cookie persistence without needing direct knowledge of the underlying DOM manipulation.

As a service, `CookieService` acts as a utility layer, facilitating state persistence across user sessions or requests managed by the client-side environment. It is designed to be injected throughout the application, allowing components like [other services](/path/to/other/service.md) or UI controllers to reliably manage user preferences or session tokens stored in cookies.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `setCookie(name: string, value: string, days?: number): void` | Method | Sets a cookie with the specified name, value, and optional expiration period in days. |
| `getCookie(name: string): string | null` | Method | Retrieves the value of a cookie by its name. Returns `null` if the cookie is not found. |
| `deleteCookie(name: string): void` | Method | Deletes a cookie by setting its expiration to a past date. |

## 3. Implementation Details & Side Effects
- **Core Logic:** Cookie setting involves calculating an expiration date if `days` is provided and formatting it into the `expires` string. Retrieving a cookie involves splitting `document.cookie` by semicolons and iterating through the resulting array to find a match for the given name. Deletion is achieved by setting a `Max-Age` of -99999999.
- **Side Effects:** Mutates external/global state by directly writing to `document.cookie`.
- **Error Handling:** No explicit error handling is implemented; failures in cookie operations rely on the browser's native handling of `document.cookie`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None