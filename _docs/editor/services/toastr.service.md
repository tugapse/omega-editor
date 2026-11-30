## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ToastService** | [src/editor/services/toastr.service.ts](/src/editor/services/toastr.service.ts) |

This component is responsible for managing and displaying transient notification messages (toasts) within the application interface. It provides a centralized mechanism for showing user feedback, such as success confirmations, errors, or general information, ensuring a consistent user experience across the application.

It functions as a dedicated service layer, abstracting the logic for displaying and automatically dismissing notifications. It integrates with Angular's dependency injection system to be available application-wide, allowing other parts of the application to trigger toasts without needing direct knowledge of the UI rendering mechanism.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ToastMessage` | Interface | Defines the structure for a toast notification, including a unique ID, the message content, and its type ('success', 'error', or 'info'). |
| `ToastService` | Class | Manages the state and display logic for all active toasts. |
| `toasts` | Signal | A public signal holding an array of all currently active `ToastMessage` objects. |
| `show` | Method | Displays a new toast message. It automatically schedules the removal of the toast after a specified duration. Accepts message string, type, and optional duration. |
| `success` | Method | A convenience method to display a toast with the 'success' type. |
| `error` | Method | A convenience method to display a toast with the 'error' type, defaulting to a longer display duration. |
| `info` | Method | A convenience method to display a toast with the 'info' type. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service maintains an internal array of toasts using an Angular `signal`. When `show` is called, a unique ID is generated and the toast is added to the signal array. A `setTimeout` mechanism is then used to schedule a callback that filters out the toast matching the ID after the specified duration, effectively dismissing it.
- **Side Effects:** Mutates the internal state (`this.toasts`) managed by the Angular `signal`. It utilizes the browser's `setTimeout` function, which is an external timing mechanism.
- **Error Handling:** No explicit exception handling is implemented; the service relies on the caller to provide valid inputs for message and type.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None