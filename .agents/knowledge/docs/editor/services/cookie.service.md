## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| CookieService | [editor/services/cookie.service.ts](/editor/services/cookie.service.ts) |

This component is responsible for providing a standardized interface to manage HTTP cookies within the application environment. Its primary function is to encapsulate the browser's `document.cookie` API, allowing developers to reliably set, retrieve, and delete cookies with configurable expiration times.

It functions as a core utility service within the application architecture, specifically designed to handle client-side state persistence via cookies. It abstracts the low-level DOM manipulation, making cookie operations accessible across various parts of the application, such as those managed by [editor/services/cookie.service.md](/editor/services/cookie.service.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `setCookie(name: string, value: string, days?: number): void` | Method | Sets a cookie with the given name, value, and optional expiration in days. |
| `getCookie(name: string): string | null` | Method | Retrieves the value of a cookie by its name, returning null if not found. |
| `deleteCookie(name: string): void` | Method | Deletes a cookie specified by its name by setting its expiration to the past. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `setCookie` method calculates an expiration date based on the provided days and constructs the necessary cookie string. `getCookie` parses the entire `document.cookie` string by splitting it by semicolons and iterating through the parts to find a match. `deleteCookie` sets a cookie with a maximum age of -99999999 to force immediate expiration.
- **Side Effects:** Interacts directly with the browser's global `document.cookie` property, which constitutes a side effect on the client-side state/storage.
- **Error Handling:** No explicit exception handling is implemented; operations rely on the browser's native cookie handling mechanisms.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None
