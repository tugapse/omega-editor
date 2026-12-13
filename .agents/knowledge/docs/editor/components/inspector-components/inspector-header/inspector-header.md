# InspectorHeader (`editor/components/inspector-components/inspector-header/inspector-header.ts`)

This component renders the header for the inspector panel, managing its state (floating/docked) and providing controls to close it or signal state changes upon closing.

## Look here to
- change the default window title displayed in the inspector header
- implement logic for when the inspector panel should toggle between floating and docked modes
- trigger a canvas resize after the inspector panel is closed
- find the method responsible for notifying the scene tree that the selected entity has changed
- trigger a save state request from the editor when the inspector is closed

## Not here
- The definition of `SceneEntity`: see [omega-game-engine].
- The implementation of the `EditorService`: see [editor/services/editor.service.md].
- The implementation of the `SceneTreeService`: see [editor/services/scene-tree.service.md].
- The translation keys used: see [i18n/i18n.md].

## How it works
### Closing the Inspector Header
1. The `onClose()` method is called.
2. `this.sceneTreeService.onEntitySelected.emit()` is called to notify the scene tree of the entity selection change.
3. `this.editorService.onEditorSaveStateRequest.emit()` is called to request a save state from the editor.
4. A `setTimeout` is used to delay calling `this.editorService.requestCanvasResize()` by 30ms.

## Changing it
### Changing the default window title
1. Update the `windowTitle` input binding in the template to use a different translation key or a hardcoded string.
2. Ensure the `tr` object from `scoped('editor.inspector_components.inspector_header')` is correctly initialized if the translation context changes.

### Modifying the close sequence
1. Modify the `onClose()` method in `InspectorHeader`.
2. Adjust the sequence of calls to `sceneTreeService.onEntitySelected.emit()`, `editorService.onEditorSaveStateRequest.emit()`, or the `setTimeout` call.

## Contracts & pitfalls
- The component relies on `SceneEntity` being correctly provided via the `entity` input.
- The `onClose()` method assumes that calling `requestCanvasResize()` after a short delay (30ms) is the correct timing for the canvas to update after the inspector closes.
- The `toggleFloating` output event is expected to be consumed by a parent component to manage the panel's state.

## Configuration
No configuration.
