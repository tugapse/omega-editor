## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **WindowService** | [src/editor/services/window.service.ts](/src/editor/services/window.service.ts) |

This service manages the lifecycle, state, and focus of multiple application windows. Its primary responsibility is to maintain a registry of active windows, allowing the application to track which windows exist, which one is currently active, and to control their stacking order (z-index).

This component acts as a central state manager for window management within the application. It provides observable streams (`windows$` and `activeWindowId$`) for components to reactively subscribe to window changes. It interacts with the application state by modifying the list of windows, which is governed by the `WindowConfig` interface imported from [editor/interfaces/window.md](/editor/interfaces/window.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `WindowService` | Class | Manages the collection and focus state of application windows. |
| `windows$` | Observable | Stream emitting the current array of all active `WindowConfig` objects. |
| `activeWindowId$` | Observable | Stream emitting the ID of the currently focused window, or `null`. |
| `open(config)` | Method | Creates a new window instance, assigns it a unique ID and the next highest z-index, adds it to the registry, and sets it as active. |
| `openOnce(config)` | Method | Attempts to find an existing window matching the provided component configuration; if found, it focuses it; otherwise, it opens a new one. |
| `closeByComponent(component)` | Method | Iterates through all registered windows and closes every window whose component matches the provided `component` argument. |
| `focus(id)` | Method | Brings the window specified by `id` to the front by assigning it the newest, highest z-index, and updates the active window ID. |
| `close(id)` | Method | Removes the window specified by `id` from the registry. If the closed window was active, it attempts to focus the next most recently active window or sets the active ID to `null`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses `BehaviorSubject`s to maintain mutable state for the list of windows and the active window ID. Window creation assigns a unique ID via `crypto.randomUUID()` and increments a private `zIndexCounter`. Focusing a window involves iterating over the current window list and updating the target window's `zIndex` to the new maximum. Closing logic handles the cascade effect of deactivation, ensuring the next highest z-index window becomes active if the currently focused window is removed.
- **Side Effects:** Mutates internal state managed by `BehaviorSubject`s, which propagates changes externally. It relies on the browser's `crypto.randomUUID()` for ID generation.
- **Error Handling:** The `close` method includes logic to gracefully handle the scenario where the last window is closed, setting `activeWindowIdSubject` to `null`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`
- **Internal:** [editor/interfaces/window.md](/editor/interfaces/window.md)