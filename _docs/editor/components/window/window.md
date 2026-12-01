## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AssetExplorerWindow** | [editor/components/window/window.ts](/editor/components/window/window.ts) |

This component is responsible for rendering and managing the visual representation of an asset explorer window within the editor interface. It acts as a container, allowing dynamic content to be injected into its body via the `childComponentType` input, while also managing its state such as visibility, title, and maximization status.

Architecturally, `AssetExplorerWindow` serves as a primary UI component. It relies heavily on the [WindowService](/editor/services/window.service.md) to handle global window state changes, such as focusing or closing the window, and utilizes directives like [MovableDirective](/editor/directives/moveable.directive.md) to enable user interaction with the window frame.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `windowId` | Input | A unique string identifier for the window instance. |
| `windowtitle` | Input | The title text displayed on the window header. |
| `windowIconName` | Input | The name of the icon to display on the window. |
| `windowFooter` | Input | Content to be rendered in the window's footer area. |
| `childComponentType` | Input | The Angular `Type` of the component to be rendered inside the window. |
| `childInputs` | Input | An optional `Record` containing input data to pass to the child component. |
| `isActive` | Input | A boolean indicating if the window is currently active/focused. |
| `isMaximized` | Input | A boolean indicating if the window is currently maximized. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes with a dependency on `WindowService`. It implements a `mousedown` event listener via `@HostListener` which calls `windowService.focus(this.windowId)` upon clicking the window element, ensuring the window gains focus. The `closeWindow` method delegates the closing action to `windowService.close(this.windowId)`.
- **Side Effects:** Interacts with external/global state via `WindowService` to manage focus and closure events.
- **Error Handling:** No explicit error handling mechanisms are implemented in the visible logic.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/common`, `@angular/core`
- **Internal:** [MovableDirective](/editor/directives/moveable.directive.md), [WindowService](/editor/services/window.service.md), [Icon](/src/app/components/icon/icon.md)