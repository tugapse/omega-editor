## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ToastService** | [src/editor/services/toastr.service.ts](/src/editor/services/toastr.service.ts) |

This component is responsible for managing and displaying transient notification messages (toasts) within the application interface. It provides a centralized mechanism for triggering success, error, or informational alerts to the user. The core functionality involves adding a message to a visible queue and automatically removing it after a specified duration.

As a service, `ToastService` acts as a global utility layer, decoupling the logic of displaying notifications from the components that trigger them. It manages the state of all active toasts using Angular signals, making it accessible throughout the application architecture, potentially interacting with UI components that subscribe to the `toasts` signal.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ToastMessage` | Interface | Defines the structure for a single toast notification, including its unique ID, message content, and type ('success', 'error', or 'info'). |
| `ToastService` | Class | Manages the lifecycle and display of toast messages. |
| `toasts` | Signal | A public signal holding an array of active `ToastMessage` objects. |
| `show(message: string, type: 'success' | 'error' | 'info' = 'info', duration: number = 4000): void` | Method | Displays a new toast message. It assigns a unique ID, adds it to the `toasts` signal, and schedules its removal after the specified `duration`. |
| `success(msg: string): void` | Method | A convenience method to display a toast with the 'success' type. |
| `error(msg: string): void` | Method | A convenience method to display a toast with the 'error' type, defaulting to a longer display duration (6000ms). |
| `info(msg: string): void` | Method | A convenience method to display a toast with the 'info' type. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `show` method generates a unique ID, updates the internal `toasts` signal by appending the new message, and then uses `setTimeout` to schedule a state update that filters out the toast matching the generated ID after the specified duration. The convenience methods (`success`, `error`, `info`) wrap calls to `show` with predefined types and durations.
- **Side Effects:** Mutates the internal state managed by the `toasts` signal, which is observable by other parts of the application. It uses `setTimeout` to schedule asynchronous state mutation.
- **Error Handling:** No explicit error handling (try/catch blocks) is present in the provided code.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None