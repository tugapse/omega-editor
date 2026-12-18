# EditorInpector (`src/editor/inspectors/inpector-window/inpector.ts`)

This component manages the display and behavior of the Inspector panel, supporting both docked and floating window modes for inspecting `SceneEntity` properties.

## Look here to
- How to make the Inspector panel float or dock using the `floating` input?
- Where is the logic to bring the Inspector to the front layer when it is floating?
- How do I change the dimensions or positioning constants for the floating Inspector?
- What triggers a canvas resize after toggling the floating state?
- How is the Inspector's Z-index determined for window layering?

## Not here
- The definition of `SceneEntity` being inspected: see `omega-game-engine`.
- The implementation of the entity property display: see `../entity-inspector/entity-inspector.md`.
- The mechanism for saving editor settings: see `editor/core/editor.settings.md`.

## How it works
### Initialization and Floating Setup
1. The component initializes, setting up a watcher via `inject(SceneDirtyService).watchInspector` on its native element.
2. In `ngOnInit`, if `this.floating` is true, `bringToFront()` is called to ensure the Inspector is visible above other windows.
3. The `zIndex` getter retrieves the appropriate Z-index for the `INSPECTOR_LAYER` from `WindowService`.

### Toggling Floating State
1. `toggleFloating()` is called to flip the `workspace.inspectorFloating` setting within `EditorSettingsService`.
2. If the state changes to docked (`!workspace.inspectorFloating`), `workspace.showRightpanel` is explicitly set to true.
3. `EditorSettingsService.saveSettings()` persists the change.
4. A 30ms delay triggers `EditorService.requestCanvasResize()` to accommodate the layout change.

### Cleanup
1. In `ngOnDestroy`, the scene watching is stopped via `this.stopWatching()`.
2. If `this.floating` was true, `windowService.removeLayer(INSPECTOR_LAYER)` is called to clean up the window layer.

## Changing it
### Modifying Floating Window Dimensions
1. Adjust the constants `FLOAT_WIDTH`, `FLOAT_MARGIN`, or `FLOAT_TOP` in `src/editor/inspectors/inpector-window/inpector.ts`.
2. If the change affects layout logic, ensure `EditorService.requestCanvasResize()` is called appropriately in `toggleFloating()`.

### Changing Layering Behavior
1. Modify the `INSPECTOR_LAYER` constant if a different identifier is needed for window management.
2. Update the logic in `ngOnInit` or `ngOnDestroy` if the layer raising/removal conditions change.

## Contracts & pitfalls
- The `targetEntity` input must be a valid `SceneEntity` for property inspection to function correctly.
- Changes to `workspace.inspectorFloating` in `toggleFloating()` must be paired with setting `workspace.showRightpanel = true` when docking back, or the right panel may not appear.
- The `stopWatching` mechanism relies on the `SceneDirtyService` correctly tracking changes on the component's native element.
- The `setTimeout` delay (30ms) in `toggleFloating()` is a dependency for `EditorService.requestCanvasResize()` to execute correctly after settings are saved.

## Configuration
No configuration.
