## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EditorInpector** | [src/editor/inspectors/inpector-window/inpector.ts](/src/editor/inspectors/inpector-window/inpector.ts) |

This component is responsible for rendering and managing the Inspector panel within the editor environment. Its primary function is to display properties and data related to a specific `SceneEntity` passed to it via an `@Input`. It supports two modes of operation: being docked within the main right panel or existing as a movable, resizable floating window.

Architecturally, `EditorInpector` acts as a presentation layer component. It relies on `EditorService` and `EditorSettingsService` to interact with the core editor state and configuration. It utilizes sub-components like [InspectorHeader](/src/editor/inspectors/inpector-window/components/inspector-components/inspector-header/inspector-header.md) and [EntityInspector](/src/editor/inspectors/inpector-window/entity-inspector/entity-inspector.md) to handle specific UI rendering tasks.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `targetEntity` | Input | The `SceneEntity` object that this inspector should display properties for. |
| `floating` | Input | A boolean flag determining if the inspector should render as a floating window (true) or be docked (false). |
| `toggleFloating()` | Method | Toggles the floating state of the inspector by updating the editor settings and requesting a canvas resize. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component calculates its fixed floating position (`floatX`, `floatY`) based on predefined constants (`FLOAT_WIDTH`, `FLOAT_MARGIN`, `FLOAT_TOP`) and the window's inner width. The `toggleFloating` method modifies the `workspace.inspectorFloating` setting within `EditorSettingsService` and ensures the right panel is visible if the inspector is docked.
- **Side Effects:** Mutates external/global state by calling `this.editorSettings.saveSettings()` and triggers a canvas resize via `this.editorService.requestCanvasResize()`.
- **Error Handling:** None explicitly documented; relies on Angular change detection and service methods for state management.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/common`, `@angular/core`
- **Internal:** [MovableDirective](/src/editor/directives/moveable.directive.md), [EditorService](/src/editor/services/editor.service.md), [EditorSettingsService](/src/editor/services/editor.settings.md), [Icon](/src/app/components/icon/icon.md), [InspectorHeader](/src/editor/inspectors/inpector-window/components/inspector-components/inspector-header/inspector-header.md), [EntityInspector](/src/editor/inspectors/inpector-window/entity-inspector/entity-inspector.md)