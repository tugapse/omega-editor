# ViewportToolbar (`src/editor/viewport/toolbar/viewport-toolbar.ts`)

This component renders the interactive toolbar positioned alongside the viewport, providing controls for gizmo modes, view modes (2D/3D), aspect ratios, and engine settings visibility.

## Look here to
- change the available gizmo modes displayed in the toolbar
- modify how the viewport switches between 2D and 3D modes
- alter the logic for toggling the transformation space between World and Local
- implement a new control for viewport settings, like engine statistics visibility
- adjust the aspect ratio selection for the Game view
- understand how the toolbar maintains focus when interacting with its buttons

## Not here
- The definition of available gizmo modes: see [editor/viewport/gizmos/gizmo-mode.enum.md](/editor/viewport/gizmos/gizmo-mode.enum.md).
- The logic for camera aspect ratios: see [editor/viewport/camera/game-view.md](/editor/viewport/camera/game-view.md).
- The service responsible for managing the overall editor state: see [editor/core/editor.service.md](/editor/core/editor.service.md).
- The service managing UI stage screens: see [editor/ui/stage/stage-screens.ts](/editor/ui/stage/stage-screens.ts).

## How it works
### Initializing ViewportToolbar
1. The component initializes by injecting `EditorService` and `EditorSettingsService`.
2. It reads the current `viewMode` and `gameAspect` from `editorService`.
3. It establishes reactive signals for `gizmoMode` and `transformSpace` from `editorService`.
4. It computes `isWorld` based on the current `transformSpace` signal.

### Toggling Transformation Space
1. A call to `toggleTransformSpace()` checks the current state of `isWorld()`.
2. It calls `editorService.setTransformSpace()` with the opposite value (`TransformSpace.Local` or `TransformSpace.World`).

### Toggling 2D Mode
1. A call to `toggle2D()` reads the current `is2D()` state.
2. It calls `editorService.setViewport2D()` with the inverted boolean value.

### Setting Gizmo Mode
1. A call to `setGizmoMode(mode)` passes the desired `mode` directly to `editorService.setGizmoMode(mode)`.

### Toggling Game Muted State
1. A call to `toggleMuted()` reads the current `muted()` state from `editorService`.
2. It calls `editorService.setGameMuted()` with the inverted boolean value.

## Changing it
### Adding a new Gizmo Mode
1. Define the new mode in [editor/viewport/gizmos/gizmo-mode.enum.md](/editor/viewport/gizmos/gizmo-mode.enum.md).
2. Add a new entry to the `tools` array within `ViewportToolbar`, providing the mode, icon, and localized title.
3. Update the template (`./viewport-toolbar.html`) to render the new tool button.

### Changing the Aspect Ratio Selection
1. Modify the `tools` array or related logic if a new aspect ratio needs to be exposed in the toolbar.
2. Ensure the new `GameAspectId` is available in [editor/viewport/camera/game-view.md](/editor/viewport/camera/game-view.md).
3. Update the template to include the new aspect ratio selection control.

## Contracts & pitfalls
- The component relies on `editorService` to hold the single source of truth for `gizmoMode`, `transformSpace`, and `viewMode`.
- Changes to `editorService`'s state management (e.g., how `setGizmoMode` is implemented) will directly affect the toolbar's displayed state.
- The `keepFocus` method prevents button clicks from losing viewport focus; this behavior must be maintained if the toolbar is moved or refactored.
- `toggleStats()` modifies settings via `editorSettingsService` and immediately calls `settings.saveSettings()`, meaning setting visibility is persistent.

## Configuration
No configuration.
