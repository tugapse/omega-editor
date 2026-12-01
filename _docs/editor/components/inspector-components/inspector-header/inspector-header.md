## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **InspectorHeader** | [src/editor/components/inspector-components/inspector-header/inspector-header.ts](/src/editor/components/inspector-components/inspector-header/inspector-header.ts) |

This component is responsible for rendering the header section of the Inspector panel within the editor interface. Its primary function is to display metadata about the currently selected entity, such as its name, and to manage the panel's presentation state (whether it is floating or docked).

It acts as a presentation layer component, receiving data via `@Input()` properties like `entity` and `windowTitle`. It communicates user interactions, such as closing the inspector or toggling its floating state, by emitting events via `@Output()` properties, thereby coordinating state changes with higher-level services like [EditorService](/src/editor/services/editor.service.md) and [SceneTreeService](/src/editor/services/scene-tree.service.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `entity` | Input | The `SceneEntity` currently being inspected. Can be null. |
| `windowTitle` | Input | The title displayed in the inspector window. Defaults to 'Inspector'. |
| `floating` | Input | A boolean indicating if the inspector panel is floating (true) or docked (false). |
| `toggleFloating` | Output | Emits a signal when the user requests to change the panel's floating state. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `onClose` method orchestrates several state changes upon closing the component. It first signals the selection change via `sceneTreeService.onEntitySelected.emit()`, then requests a save state update via `editorService.onEditorSaveStateRequest.emit()`, and finally schedules a canvas resize request using `setTimeout` to ensure DOM updates are processed before resizing.
- **Side Effects:** Mutates external/global state by emitting events to `SceneTreeService` and `EditorService`, which likely trigger state changes in the application's core services. It also calls `editorService.requestCanvasResize()`, which affects the rendering context.
- **Error Handling:** No explicit exception handling is present in the provided methods.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [EditorService](/src/editor/services/editor.service.md), [SceneTreeService](/src/editor/services/scene-tree.service.md), [SceneEntity](/omega-game-engine), [Icon](/src/app/components/icon/icon.md), [Toggle](/src/app/components/toggle/toggle.md)