# EditorInpector (`src/editor/inspectors/inpector-window/inpector.ts`)

This component renders the Inspector panel, managing whether it appears as a floating window or is docked within the editor's right panel.

## Look here to
- determine if the Inspector should behave as a floating window or be docked
- find out how to programmatically bring the Inspector to the front layer
- see how toggling the floating state affects the editor's right panel visibility
- understand which entity the Inspector is currently inspecting
- find the constants defining the floating window's size and position

## Not here
- The definition of `SceneEntity`: provided by `omega-game-engine`.
- The logic for rendering individual entity properties: handled by `EntityInspector` ([../entity-inspector/entity-inspector.md]).
- The mechanism for saving settings: handled by `EditorSettingsService` ([../editor/services/editor.settings.md]).

## How it works
### Initialization and Layer Management
1. The component initializes, setting up a watcher via `SceneDirtyService` to track changes on the native element.
2. If the `@Input() floating` property is true, `ngOnInit` calls `bringToFront()`, which uses `WindowService` to raise the `INSPECTOR_LAYER`'s Z-index.
3. On destruction (`ngOnDestroy`), the watcher is stopped, and if the Inspector was floating, `WindowService` removes the `INSPECTOR_LAYER`.

### Toggling Floating State
1. `toggleFloating()` reads the `workspace` settings from `EditorSettingsService`.
2. It inverts the `workspace.inspectorFloating` flag.
3. If the state switches to not floating (docked), it ensures `workspace.showRightpanel` is true.
4. `EditorSettingsService.saveSettings()` persists the change, followed by a delayed call to `EditorService.requestCanvasResize()`.

## Changing it
### Changing the Floating Window Size/Position
1. Modify the constants `FLOAT_WIDTH`, `FLOAT_MARGIN`, or `FLOAT_TOP` at the top of the file.
2. If the change requires a different layer name, update `INSPECTOR_LAYER` and ensure `WindowService` is aware of the new layer name.

### Modifying the Docking/Floating Toggle Logic
1. Update the logic within `toggleFloating()` to change how `workspace.inspectorFloating` is toggled or how `workspace.showRightpanel` is set.
2. Ensure that `EditorSettingsService.saveSettings()` is called after any modification to the workspace settings.

## Contracts & pitfalls
- The Inspector relies on `SceneDirtyService` to correctly watch the native element provided during initialization.
- When toggling to docked mode, the code explicitly forces `workspace.showRightpanel = true` if it was previously floating, which is a necessary contract for the UI to function correctly.
- The floating window's position (`floatX`, `floatY`) is calculated based on `window.innerWidth` and fixed constants, meaning it is not dynamically responsive to window resizing unless `EditorService.requestCanvasResize()` is triggered.

## Configuration
No configuration.
