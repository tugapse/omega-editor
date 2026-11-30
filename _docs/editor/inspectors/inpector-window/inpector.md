## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **EditorInpector** | [editor/inspectors/inpector-window/inpector.ts](/editor/inspectors/inpector-window/inpector.ts) |

This component is responsible for rendering and managing the Inspector window within the editor environment. It provides the UI mechanism for displaying properties and data related to a selected `SceneEntity`. Its primary function is to control the window's presentation—either as a fixed docked panel or as a movable, floating window—based on user configuration.

Architecturally, `EditorInpector` acts as a presentation layer component that consumes state from `EditorService` and `EditorSettingsService`. It utilizes `EntityInspector` to handle the actual entity inspection logic and relies on `MovableDirective` to enable floating window manipulation, fitting into the UI component hierarchy of the editor.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EditorInpector` | Class | Manages the Inspector window state. Accepts `targetEntity` (the entity to inspect) and `floating` (boolean to determine window mode) via `@Input()`. |
| `toggleFloating()` | Method | Toggles the `inspectorFloating` setting within the workspace configuration, updating the UI state and triggering a canvas resize. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component calculates initial floating window positions (`floatX`, `floatY`) based on predefined constants. The `toggleFloating` method modifies the `workspace.inspectorFloating` flag in the settings service, ensuring that if it switches to docked mode, the right panel is explicitly shown.
- **Side Effects:** The code mutates external state by calling `this.editorSettings.saveSettings()` and triggers a canvas resize via `this.editorService.requestCanvasResize()` after a short delay.
- **Error Handling:** No explicit error handling mechanisms are present in the provided logic.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `window` (Browser API)
- **Internal:** [CommonModule](/@angular/common.md), [Component](/@angular/core.md), [MovableDirective](/@editor/directives/moveable.directive.md), [EditorService](/@editor/services/editor.service.md), [EditorSettingsService](/@editor/services/editor.settings.md), [SceneEntity](/omega-game-engine.md), [Icon](/src/app/components/icon/icon.md), [InspectorHeader](/../../components/inspector-components/inspector-header/inspector-header.md), [EntityInspector](/../entity-inspector/entity-inspector.md)