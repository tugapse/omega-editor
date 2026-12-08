## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorInpector | /editor/inspectors/inpector-window/inpector.ts |

This component is responsible for rendering the Inspector panel within the editor environment. It manages the display mode of the inspector, allowing it to either be docked within the main right panel or function as a separate, movable, and resizable floating window. Its primary responsibility is to present detailed information about a selected entity to the user.

This component acts as a presentation layer controller within the editor's UI architecture. It receives the target entity via an `@Input()` and coordinates its behavior by interacting with the [EditorService](/editor/services/editor.service.ts) and [EditorSettingsService](/editor/services/editor.settings.ts) to manage its state (floating vs. docked) and trigger necessary UI updates, such as canvas resizing.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EditorInpector` | Class | Manages the inspector's display state and content presentation. |
| `targetEntity` | Input | The `SceneEntity` object whose properties are to be inspected. |
| `floating` | Input | A boolean flag determining if the inspector should render as a floating window. |
| `toggleFloating()` | Method | Toggles the floating state of the inspector, updating settings and requesting a canvas resize. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component calculates initial floating window positions (`floatX`, `floatY`) based on predefined constants. The `toggleFloating` method flips the `inspectorFloating` flag within the workspace settings, ensuring that if it switches to docked mode, the right panel is visible.
- **Side Effects:** Interacts with the filesystem/global state via `EditorSettingsService` to save configuration changes. It also calls `editorService.requestCanvasResize()` to notify the rendering system of potential layout changes.
- **Error Handling:** No explicit error handling is implemented; state changes rely on the services to manage internal consistency.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** [EditorService](/editor/services/editor.service.ts), [EditorSettingsService](/editor/services/editor.settings.ts), [MovableDirective](/editor/directives/moveable.directive.ts), [InspectorHeader](/editor/inspectors/inpector-window/inspector-header/inspector-header.md), [EntityInspector](/editor/inspectors/entity-inspector/entity-inspector.md), [Icon](/app/components/icon/icon.md)
