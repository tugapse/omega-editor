## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ToastService** | [editor/services/toastr.service.ts](/editor/services/toastr.service.ts) |

This component is responsible for managing and displaying transient notification messages, commonly known as "toasts," within the application interface. It provides a centralized mechanism for triggering alerts to the user regarding various events, such as successful operations or errors.

It functions as a service layer component, designed to be injected application-wide via Angular's dependency injection system. It manages the state of currently visible toasts, allowing other parts of the application to request notifications without needing direct knowledge of the UI rendering mechanism.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ToastMessage` | Interface | Defines the structure for a single toast notification, including its unique ID, message content, and type ('success', 'error', or 'info'). |
| `ToastService` | Class | Manages the lifecycle and display of toast messages. |
| `toasts` | Signal | A read-only signal exposing the current array of active `ToastMessage` objects. |
| `show` | Method | Displays a new toast message. Accepts the message string, optional type, and optional display duration. |
| `success` | Method | Convenience method to show a toast with the 'success' type. |
| `error` | Method | Convenience method to show a toast with the 'error' type, defaulting to a longer display duration. |
| `info` | Method | Convenience method to show a toast with the 'info' type. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `ToastService` maintains an internal array of toasts managed by an Angular `signal`. The `show` method adds a new toast to this array and schedules a `setTimeout` callback. This callback is responsible for removing the specific toast from the array after the specified duration has elapsed.
- **Side Effects:** Interacts with the application state via the `toasts` signal, which is consumed by the UI layer. It uses `setTimeout` to manage asynchronous timing for message dismissal.
- **Error Handling:** No explicit exception handling is implemented; the service relies on the caller to provide valid inputs for message content and type.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [editor/services/toastr.service.md](/editor/services/toastr.service.md)
