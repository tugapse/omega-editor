## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ViewportToolbar | [editor/components/viewport-toolbar/viewport-toolbar.ts](/editor/components/viewport-toolbar/viewport-toolbar.ts) |

This component is responsible for rendering the toolbar located at the top of the editor viewport. Its primary function is to provide user controls for switching between different editor modes, such as Scene view or Game view, and managing view-specific settings like gizmo modes and aspect ratios. It aggregates various state controls to allow users to interactively configure the editor's presentation layer.

Architecturally, `ViewportToolbar` acts as a controller/presentational component that interfaces heavily with core editor services. It reads state from [EditorService](/editor/services/editor.service.md) and [EditorSettingsService](/editor/services/editor.settings.md) to display current settings, and it calls methods on these services to apply user changes, such as setting the view mode or toggling statistics visibility.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ViewportToolbar` | Class | Manages the UI elements for the viewport toolbar, exposing methods to control editor state. |
| `setViewMode(mode: ViewMode)` | Method | Changes the editor's current view mode to the specified `ViewMode`. |
| `setGizmoMode(mode: GizmoMode)` | Method | Sets the active gizmo mode within the editor. |
| `toggleTransformSpace()` | Method | Toggles the current transformation space between World and Local. |
| `setAspect(id: GameAspectId)` | Method | Sets the game aspect ratio to the specified `GameAspectId`. |
| `toggleStats()` | Method | Toggles the visibility of engine statistics within the viewport. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses Angular's `inject` function to obtain instances of `EditorService` and `EditorSettingsService`. It exposes reactive signals derived from the services for `gizmoMode` and `transformSpace`. The `toggleTransformSpace` method implements a simple state flip based on the current signal value.
- **Side Effects:** The component interacts with the application state by calling methods on `EditorService` (e.g., `setViewMode`, `setGizmoMode`, `setGameAspect`) and mutates the settings object via `EditorSettingsService` when `toggleStats` is called, subsequently calling `settings.saveSettings()`.
- **Error Handling:** No explicit exception handling is implemented within the component logic shown.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/core/rxjs-interop`
- **Internal:** [EditorService](/editor/services/editor.service.md), [EditorSettingsService](/editor/services/editor.settings.md), [GizmoMode](/editor/behaviours/scene-editor/gizmo-mode.enum.md), [TransformSpace](/editor/behaviours/scene-editor/transform-space.enum.md), [GameAspectId](/editor/scene/game-view.md), [ViewMode](/editor/scene/game-view.md), [Icon](/app/components/icon/icon.md)
