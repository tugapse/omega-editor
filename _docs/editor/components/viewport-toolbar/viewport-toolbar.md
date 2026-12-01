## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **ViewportToolbar** | [src/editor/components/viewport-toolbar/viewport-toolbar.ts](/src/editor/components/viewport-toolbar/viewport-toolbar.ts) |

This component is responsible for rendering the toolbar located at the top of the editor viewport. Its primary function is to provide users with immediate access to critical editor controls, such as switching between Scene and Game views, adjusting gizmo modes, and configuring the aspect ratio. It encapsulates the UI elements necessary for managing the editor's primary operational modes.

Architecturally, `ViewportToolbar` acts as a presentation layer component. It consumes state and services from [EditorService](/src/editor/services/editor.service.md) and [EditorSettingsService](/src/editor/services/editor.settings.md) to display current settings and dispatch user actions back to the respective services. It utilizes Angular's `ChangeDetectionStrategy.OnPush` to optimize rendering performance.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ViewportToolbar` | Class | Manages the viewport toolbar UI, exposing methods to control editor modes and settings. |
| `setViewMode(mode: ViewMode)` | Method | Changes the editor's current view mode by calling `editorService.setViewMode(mode)`. |
| `setGizmoMode(mode: GizmoMode)` | Method | Sets the active gizmo mode within the editor by calling `editorService.setGizmoMode(mode)`. |
| `toggleTransformSpace()` | Method | Toggles the transform space between World and Local by calling `editorService.setTransformSpace()`. |
| `setAspect(id: GameAspectId)` | Method | Sets the active game aspect ID via `editorService.setGameAspect(id)`. |
| `toggleStats()` | Method | Toggles the visibility of engine statistics in the viewport by mutating settings and saving them. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses Angular's `inject` function to obtain instances of `EditorService` and `EditorSettingsService`. It exposes reactive signals (`gizmoMode`, `transformSpace`) derived from the services. State changes are handled by calling setter methods on the injected services. The `toggleStats` method directly mutates the settings object and calls `settings.saveSettings()`.
- **Side Effects:** The code mutates external state managed by `EditorSettingsService` (specifically `settings.settings.viewport.isEngineStatsVisible`) and calls `settings.saveSettings()`, which implies persistence or state synchronization outside the component's immediate scope.
- **Error Handling:** No explicit error handling (try/catch blocks) is present in the component logic.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/core/rxjs-interop`
- **Internal:** [GizmoMode](/src/editor/behaviours/scene-editor/gizmo-mode.enum.md), [TransformSpace](/src/editor/behaviours/scene-editor/transform-space.enum.md), [GAME_ASPECTS](/src/editor/scene/game-view.md), [EditorService](/src/editor/services/editor.service.md), [EditorSettingsService](/src/editor/services/editor.settings.md), [Icon](/src/app/components/icon/icon.md)