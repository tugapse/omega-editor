## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| InspectorHeader | [editor/components/inspector-components/inspector-header/inspector-header.ts](/editor/components/inspector-components/inspector-header/inspector-header.ts) |

This component is responsible for rendering the header section of the Inspector panel within the editor interface. Its primary function is to display contextual information, such as the entity being inspected, and to manage the panel's state, specifically whether it is floating or docked. It provides mechanisms for users to close the inspector and trigger state saving actions.

It functions as a presentation component within the application's UI layer. It relies on services like [EditorService](/editor/services/editor.service.md) and [SceneTreeService](/editor/services/scene-tree.service.md) to interact with the core editor state, and it utilizes reusable UI elements like [Icon](/app/components/icon/icon.md) and [Toggle](/app/components/toggle/toggle.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `entity` | Input | The `SceneEntity` object currently selected in the editor. |
| `windowTitle` | Input | The title displayed in the inspector window, defaults to 'Inspector'. |
| `floating` | Input | A boolean indicating if the inspector panel is currently floating. |
| `toggleFloating` | Output | Emits a signal when the user interacts with the floating/docking control. |
| `onClose()` | Method | Closes the inspector, notifies the scene tree of selection change, requests editor save state, and triggers a canvas resize. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages its state based on input properties (`entity`, `floating`). The `onClose` method orchestrates several state changes: it emits an event via `sceneTreeService` to deselect the entity, emits a request via `editorService` to save the current editor state, and schedules a canvas resize operation.
- **Side Effects:** Interacts with the network/application state by emitting events via `EditorService` and `SceneTreeService`. It also triggers a canvas resize, which implies interaction with the rendering context.
- **Error Handling:** No specific exception handling is implemented; it relies on the underlying services to manage state transitions.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [EditorService](/editor/services/editor.service.md), [SceneTreeService](/editor/services/scene-tree.service.md), [Icon](/app/components/icon/icon.md), [Toggle](/app/components/toggle/toggle.md)
