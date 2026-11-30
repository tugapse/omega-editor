## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| WindowService | [src/editor/services/window.service.ts](/src/editor/services/window.service.ts) |

This service is responsible for managing the lifecycle, state, and visibility of multiple editor windows within the application. It maintains a collection of active window configurations and tracks which window is currently focused, allowing for complex window management operations like opening, focusing, and closing.

It acts as a central state management layer for window interactions. It exposes observable streams for external components to subscribe to the list of all windows and the ID of the currently active window, facilitating reactive UI updates across the application, such as those managed by components referencing [WindowConfig](/editor/interfaces/window.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `WindowService` | Class | Manages the state and operations for multiple editor windows. |
| `windows$` | Observable | An observable stream emitting the current array of all active `WindowConfig` objects. |
| `activeWindowId$` | Observable | An observable stream emitting the ID of the currently focused window, or `null`. |
| `open(config: Omit<WindowConfig, 'id' | 'zIndex'>)` | Method | Creates a new window instance, assigns it a unique ID and the highest available z-index, adds it to the list, and sets it as the active window. |
| `openOnce(config: Omit<WindowConfig, 'id' | 'zIndex'>)` | Method | Checks if a window matching the provided configuration already exists. If so, it focuses that existing window; otherwise, it opens a new one. |
| `focus(id: string)` | Method | Brings a specific window to the front by assigning it a new, higher z-index. It only updates the state if the window is not already active. |
| `close(id: string)` | Method | Removes the window matching the provided ID from the active list. If the closed window was active, it automatically focuses the next highest-indexed remaining window, or sets the active ID to `null` if no windows remain. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses two `BehaviorSubject` instances (`windowsSubject` and `activeWindowIdSubject`) to maintain mutable state that is exposed as immutable observables. Window creation involves generating a UUID and incrementing a counter for z-index assignment. Focusing a window updates its z-index across all windows in the state array. Closing a window triggers logic to select the next highest z-index window to maintain focus continuity.
- **Side Effects:** Mutates internal state managed by `BehaviorSubject`s, which results in external state changes observable by subscribers. It utilizes the global `crypto.randomUUID()` function for ID generation.
- **Error Handling:** No explicit try/catch blocks are present. The `close` method includes logic to handle the edge case where the last window is closed, setting the active ID to `null`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`
- **Internal:** [WindowConfig](/editor/interfaces/window.md)