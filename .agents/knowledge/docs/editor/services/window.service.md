## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| WindowService | [editor/services/window.service.ts](/editor/services/window.service.ts) |

This component is responsible for managing the lifecycle, state, and visibility hierarchy of multiple application windows. It provides mechanisms to open new windows, focus existing ones, close specific windows, and maintain a global ordering (via `zIndex`) to determine which window is currently on top.

It serves as a centralized state management service for the application's window system. It integrates with the application's core state flow, allowing other parts of the application to interact with the collection of active windows defined by the structure in [editor/interfaces/window.md](/editor/interfaces/window.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `windows$` | Observable | An observable stream exposing the current array of all active `WindowConfig` objects. |
| `activeWindowId$` | Observable | An observable stream exposing the ID of the currently focused window, or `null` if none are open. |
| `open(config)` | Function | Creates and adds a new window to the service state, assigning it a unique ID and the next highest `zIndex`. |
| `openOnce(config)` | Function | Attempts to find an existing window matching the provided component configuration; if found, it focuses it; otherwise, it opens a new one. |
| `closeByComponent(component)` | Function | Iterates through all active windows and closes every window whose component matches the provided `component` identifier. |
| `focus(id)` | Function | Brings the window identified by `id` to the front by updating its `zIndex` to the highest value. |
| `close(id)` | Function | Removes the window identified by `id` from the active list. If the closed window was active, it attempts to focus the next highest-ranked window. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service maintains two primary state streams: one for the list of all windows (`windowsSubject`) and one for the currently focused window ID (`activeWindowIdSubject`). The `zIndexCounter` is used to ensure that any window brought to the front receives a strictly higher index than previously existing windows, enforcing a clear focus hierarchy.
- **Side Effects:** None. The service manages internal state via RxJS `BehaviorSubject`s and does not interact with the network, filesystem, or external processes.
- **Error Handling:** The `close` method includes logic to handle the case where the last window is closed, correctly setting `activeWindowIdSubject` to `null`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`
- **Internal:** [editor/interfaces/window.md](/editor/interfaces/window.md)
