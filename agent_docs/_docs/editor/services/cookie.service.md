## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| CookieService | [src/editor/services/cookie.service.ts](/src/editor/services/cookie.service.ts) |

This component provides a dedicated service for managing HTTP cookies within the browser environment. Its primary responsibility is to encapsulate the logic for setting, retrieving, and deleting cookies, abstracting the direct manipulation of `document.cookie` from the rest of the application logic.

It functions as a utility service within the application's service layer, allowing other parts of the application—such as components or other services—to interact with persistent client-side state (cookies) in a standardized, encapsulated manner, rather than scattering cookie manipulation logic throughout the codebase.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `setCookie(name: string, value: string, days?: number): void` | Method | Sets a cookie with a specified name, value, and optional expiration duration in days. |
| `getCookie(name: string): string | null` | Method | Retrieves the value associated with a given cookie name. Returns `null` if the cookie is not found. |
| `deleteCookie(name: string): void` | Method | Deletes a cookie by setting its expiration to a past date using `Max-Age=-99999999`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `setCookie` method calculates an expiration date if `days` is provided and constructs the appropriate cookie string, appending it to `document.cookie`. `getCookie` parses the semicolon-separated string returned by `document.cookie`, iterating through segments to find a match. `deleteCookie` overwrites the cookie with a directive forcing immediate expiration.
- **Side Effects:** Mutates the global `document.cookie` property, which interacts directly with the browser's global state/storage mechanism.
- **Error Handling:** No explicit error handling (try/catch blocks) is implemented; failures are implicitly handled by the browser environment.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None