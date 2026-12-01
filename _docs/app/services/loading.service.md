## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **LoadingService** | [app/services/loading.service.ts](/app/services/loading.service.ts) |

This component manages the global visibility and state of a loading indicator across the application. Its primary responsibility is to provide a centralized mechanism to signal when the application is busy performing asynchronous operations, thereby preventing user interaction during critical loading phases.

It functions as a core utility service within the application architecture. By exposing observable state via Angular Signals, it allows various parts of the UI to reactively render or hide the loading screen without needing direct coupling to the service's internal logic, fitting neatly into the application's state management layer.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `visible` | Signal<boolean> | A read-only signal indicating whether the loading screen is currently displayed. |
| `message` | Signal<string> | A read-only signal holding the text message displayed on the loading screen. |
| `show(displayMessage: string = 'Loading Workspace Environment...')` | Method | Activates the global loading screen, setting the visible state to true and updating the associated message. |
| `hide()` | Method | Deactivates the global loading screen, setting the visible state to false. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service utilizes Angular Signals (`visible` and `message`) to maintain reactive state. The `show` method updates both the visibility state and the associated message, while `hide` resets the visibility state to false.
- **Side Effects:** Mutates internal, application-wide state managed by the Angular framework via Signals.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None