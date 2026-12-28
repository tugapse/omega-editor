# ViewportToolbar (`src/editor/viewport/toolbar/viewport-toolbar.ts`)

This component manages the interactive toolbar displayed alongside the viewport, providing controls for gizmo modes, camera views, aspect ratios, and viewport display settings.

## Look here to
- How do I change the available gizmo modes shown in the toolbar?
- Where is the logic to toggle between World and Local transformation spaces?
- How can I modify the settings that control the visibility of engine stats or skeletons?
- Which service controls the viewport's 2D/3D mode and orbit/fly camera modes?
- How is the aspect ratio selected and applied to the viewport?

## Not here
- The definition of available gizmo modes: see [editor/viewport/gizmos/gizmo-mode.enum.md](/editor/viewport/gizmos/gizmo-mode.enum.md).
- The implementation of the core editor state changes: see [editor/core/editor.service.md](/editor/core/editor.service.md).
- The structure of the UI stage screens: see [editor/ui/stage/stage-screens.ts](/editor/ui/stage/stage-screens.ts).

## How it works
### Initializing ViewportToolbar
1. The component injects `EditorService` and `EditorSettingsService` to access current state and settings.
2. It initializes reactive signals for `gizmoMode` and `transformSpace` from `editorService`.
3. It computes `aspectLabel` based on the current `gameAspect` from `editorService`.

### Toggling Transformation Space
1. The `toggleTransformSpace` method reads the current state of `transformSpace` via `this.isWorld()`.
2. It calls `editorService.setTransformSpace` with the opposite value (`TransformSpace.Local` or `TransformSpace.World`).

### Toggling Viewport Modes
1. `toggle2D` calls `editorService.setViewport2D` to flip the current 2D state.
2. `toggleOrbit` calls `editorService.setViewportOrbit` to flip the current orbit state.

### Changing Gizmo Mode
1. `setGizmoMode` takes a `GizmoMode` and passes it directly to `editorService.setGizmoMode`.

### Setting Game Aspect
1. `setAspect` calls `editorService.setGameAspect` with the provided `GameAspectId`.

## Changing it
### Adding a new Gizmo Mode
1. Define the new mode in the relevant enum (e.g., `GizmoMode`).
2. Add a new entry to the `tools` array within `ViewportToolbar` to display the new mode.
3. Ensure the necessary UI/i18n translations are available via `tr("title.gizmo_new_mode")`.

### Modifying Viewport Settings Persistence
1. Change the logic within `toggleEffects` or `toggleStats` to interact with a different setting path in `editorSettings.settings.viewport`.
2. Ensure `settings.saveSettings()` is called after modifying the setting to persist the change.

## Contracts & pitfalls
- The component relies on `EditorService` providing up-to-date signals for `gizmoMode`, `transformSpace`, `viewport2D`, and `viewportOrbit` for correct UI synchronization.
- Setting gizmo mode or toggling modes must use the methods on `editorService` to ensure state is correctly propagated across the application.
- Changes to viewport visibility settings (e.g., `isEngineStatsVisible`) require calling `settings.saveSettings()` to persist the change.
- The `keepFocus` method prevents button clicks from losing focus on the viewport element itself.

## Configuration
No configuration.
