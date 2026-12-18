# ViewportToolbar (`src/editor/viewport/toolbar/viewport-toolbar.ts`)

This component manages the UI elements in the editor's top bar, controlling view modes, gizmo settings, and viewport display options like aspect ratio and statistics visibility.

## Look here to
- change the view mode between Scene and Game using `setViewMode`
- modify the active gizmo mode via `setGizmoMode`
- toggle the transformation space between World and Local using `toggleTransformSpace`
- adjust the viewport aspect ratio using `setAspect`
- control the visibility of engine statistics using `toggleStats`
- toggle the viewport between 3D and 2D mode using `toggle2D`

## Not here
- The underlying logic for view mode changes is handled by `EditorService` ([editor/core/editor.service.md]).
- The definition of available view modes and aspects is in `GameView` ([editor/viewport/camera/game-view.md]).
- The state persistence for settings is managed by `EditorSettingsService` ([editor/core/editor.settings.md]).

## How it works
### Initializing ViewportToolbar
1. The component initializes by injecting `EditorService` and `EditorSettingsService`.
2. It reads current state values like `viewMode` and `gameAspect` from `editorService`.
3. It converts reactive streams from `editorService` (`gizmoMode`, `transformSpace`) into signals using `toSignal`.

### Setting View Mode
1. A user action calls `setViewMode(mode)`.
2. This delegates the change to `editorService.setViewMode(mode)`.

### Toggling Transform Space
1. A user action calls `toggleTransformSpace()`.
2. The current state of `transformSpace()` is checked.
3. `editorService.setTransformSpace` is called with the opposite space (`Local` if current is `World`, and vice-versa).

### Toggling 2D Mode
1. A user action calls `toggle2D()`.
2. `editorService.setViewport2D` is called with the inverse of the current `is2D()` state.

### Toggling Statistics Visibility
1. A user action calls `toggleStats()`.
2. It reads the current visibility from `settings.settings.viewport.isEngineStatsVisible` via `statsVisible`.
3. It flips this boolean and updates the setting via `settings.settings.viewport.isEngineStatsVisible = !this.statsVisible`.
4. Finally, `settings.saveSettings()` is called to persist the change.

## Changing it
### Changing the default GizmoMode on load
1. Modify the `initialValue` passed to `toSignal` for `gizmoMode` in `ViewportToolbar`.
2. Ensure the desired `GizmoMode` is defined in `GizmoMode` ([editor/viewport/gizmos/gizmo-mode.enum.md]).

### Changing the initial TransformSpace on load
1. Modify the `initialValue` passed to `toSignal` for `transformSpace` in `ViewportToolbar`.
2. Ensure the desired `TransformSpace` is defined in `TransformSpace` ([editor/viewport/scene-editor/transform-space.enum.ts]).

## Contracts & pitfalls
- The component relies on `EditorService` to hold the authoritative state for `viewMode`, `gameAspect`, `gizmoMode`, and `transformSpace`.
- Changes to `isEngineStatsVisible` must be followed by calling `settings.saveSettings()` to persist the change.
- The `toggleTransformSpace` logic assumes that `TransformSpace.World` and `TransformSpace.Local` are the only two possible states.

## Configuration
No configuration.
