## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **InspectorHeader** | [src/editor/components/inspector-components/inspector-header/inspector-header.ts](/src/editor/components/inspector-components/inspector-header/inspector-header.ts) |

This component is responsible for rendering the header section of the Inspector panel within the editor UI. It provides essential controls and context for the inspector view, such as displaying the entity's name, managing the panel's floating/docked state, and providing a mechanism to close the inspector.

Architecturally, `InspectorHeader` serves as a presentation layer component. It consumes state via `@Input()` properties like `entity` and `windowTitle`, and communicates user actions (like closing or toggling state) via `@Output()` events. It relies on injected services, specifically [EditorService](/src/editor/services/editor.service.md) and [SceneTreeService](/src/editor/services/scene-tree.service.md), to interact with the application's core state management.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `entity` | Input | The `SceneEntity` currently being inspected. |
| `windowTitle` | Input | The title displayed in the inspector window, defaulting to 'Inspector'. |
| `floating` | Input | A boolean indicating if the inspector panel is floating or docked. |
| `toggleFloating` | Output | Emits an event when the user requests to change the panel's floating state. |
| `onClose()` | Method | Triggers the closing sequence of the inspector by notifying the scene tree service and editor service. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `onClose` method orchestrates the closing procedure. It first signals the `SceneTreeService` to deselect the current entity, then requests the `EditorService` to save the current editor state, and finally schedules a canvas resize request via `EditorService` after a short delay (30ms).
- **Side Effects:** The component mutates external/global state by emitting events through injected services (`SceneTreeService` and `EditorService`), which likely trigger state changes in the broader application context (e.g., deselecting an entity, saving state).
- **Error Handling:** No explicit error handling (try/catch blocks) is present in the provided logic.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [EditorService](/src/editor/services/editor.service.md), [SceneTreeService](/src/editor/services/scene-tree.service.md), [Icon](/src/app/components/icon/icon.md), [Toggle](/src/app/components/toggle/toggle.md)