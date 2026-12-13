# ViewportToolbar (`src/editor/components/viewport-toolbar/viewport-toolbar.ts`)

This component renders the toolbar at the top of the viewport, providing controls for switching between Scene/Game views, managing gizmo modes, setting aspect ratios, and toggling engine statistics visibility.

## Look here to
- change the available GizmoMode options shown in the toolbar
- modify how the viewport switches between Scene and Game modes
- adjust the logic for toggling the transform space between World and Local
- change the initial state or behavior of engine statistics visibility
- implement a new control related to viewport aspects or 2D mode

## Not here
- The underlying logic for changing the view mode is in the editor service ([editor/services/editor.service.ts](/editor/services/editor.service.md)).
- The definition of available GizmoMode options is in ([editor/behaviours/scene-editor/gizmo-mode.enum.ts](/editor/behaviours/scene-editor/gizmo-mode.enum.md)).
- The persistence of settings is handled by ([editor/services/editor.settings.ts](/editor/services/editor.settings.md)).

## How it works
### Initialization and State Reading
1. The component initializes by injecting `EditorService` and `EditorSettingsService`.
2. It reads current state values like `viewMode` and `gameAspect` directly from `editorService`.
3. It subscribes to reactive state changes for `gizmoMode` and `transformSpace` using `toSignal` from `editorService`.
4. It determines `statsVisible` by checking `settings.settings.viewport.isEngineStatsVisible`.

### Setting View Mode
1. Calling `setViewMode(mode)` delegates the change to `editorService.setViewMode(mode)`.

### Setting Gizmo Mode
1. Calling `setGizmoMode(mode)` delegates the change to `editorService.setGizmoMode(mode)`.

### Toggling Transform Space
1. Calling `toggleTransformSpace()` reads the current value of `transformSpace()`.
2. It calls `editorService.setTransformSpace()` with the opposite value (World $\leftrightarrow$ Local).

### Toggling 2D Mode
1. Calling `toggle2D()` reads the current value of `is2D()`.
2. It calls `editorService.setViewport2D()` with the inverse boolean value.

### Setting Game Aspect
1. Calling `setAspect(id)` delegates the change to `editorService.setGameAspect(id)`.

### Toggling Stats Visibility
1. Calling `toggleStats()` flips the value of `settings.settings.viewport.isEngineStatsVisible`.
2. It then calls `settings.saveSettings()` to persist the change.

## Changing it
### Changing the default GizmoMode
1. Modify the `initialValue` passed to `toSignal` for `gizmoMode` if a different default is required.
2. Ensure the new mode is defined in ([editor/behaviours/scene-editor/gizmo-mode.enum.ts](/editor/behaviours/scene-editor/gizmo-mode.enum.md)).

### Changing how stats are persisted
1. Modify the logic inside `toggleStats()` to interact with a different settings path in `EditorSettingsService`.
2. Ensure the new setting structure is supported by ([editor/services/editor.settings.ts](/editor/services/editor.settings.md)).

## Contracts & pitfalls
- `ChangeDetectionStrategy.OnPush` is used; state changes must flow through the injected services to trigger updates.
- `toggleTransformSpace()` relies on the current value of `transformSpace()` being correctly synchronized with the service state.
- `toggleStats()` requires that `settings.saveSettings()` successfully persists the change to disk or storage.

## Configuration
No configuration.
