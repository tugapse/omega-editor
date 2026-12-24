# UiStageService (`editor/ui/stage/ui-stage.service.ts`)

This service manages the rendering of the UI interface overlaid onto the editor's scene, handling screen selection and canvas drawing logic.

## Look here to
- How do I change the default screen displayed when the service initializes?
- Where is the logic to determine which canvas (selected entity or first canvas) is used for drawing?
- How is the viewport calculated when drawing the UI stage?
- What triggers the update of the `selected` entity state?
- How can I modify the drawing area boundaries (`AROUND` or `SCREEN`)?

## Not here
- The core scene data structure: defined in [editor/scene/tree/scene-tree.md](/editor/scene/tree/scene-tree.md).
- The main editor state management: handled by [editor/core/editor.service.md](/editor/core/editor.service.md).
- Entity selection events: managed by [editor/scene/tree/scene-tree.service.md](/editor/scene/tree/scene-tree.service.md).

## How it works
### Initialization and Selection
1. `UiStageService` is instantiated, injecting `EditorService`.
2. The constructor subscribes to `SceneTreeService.onEntitySelected`, updating the `selected` signal whenever an entity is selected or deselected.

### Drawing the UI Stage
1. The `draw(gl: WebGL2RenderingContext)` method is called.
2. It retrieves the current scene from `this.editor.scene`.
3. It determines the primary canvas: either the canvas of the `selected` entity (if it's in 'world' mode and belongs to the current scene), or the canvases provided by `UiPass.screenCanvases(scene)` if no specific entity canvas is used.
4. The viewport (`v`) is calculated using `this.view.viewport()` based on the determined canvas size and the current drawing buffer dimensions.
5. The drawing area is cleared using `UiStageService.clear(gl, AROUND)` and then `UiStageService.clear(gl, SCREEN)` after enabling and disabling scissor testing based on the viewport.
6. `Font.beginFrame()` is called, and `this.pass.draw(gl, this.canvases)` executes the drawing pass using the calculated viewport.
7. The internal frame counter is incremented via `this.frame.update`.

## Changing it
### Changing the default screen
1. Modify the `STAGE_SCREENS` array in `./stage-screens`.
2. Update the initial value of `readonly screen = signal<StageScreen>(STAGE_SCREENS[0]);` if the default screen needs to change.

### Adjusting drawing boundaries
1. Modify the constant arrays `AROUND` or `SCREEN` at the top of the file to change the buffer areas used for clearing.

## Contracts & pitfalls
- The `draw` method relies on `this.editor.scene` being available when called.
- The `canvas` getter prioritizes the selected entity's canvas; if that is null, it falls back to `this.canvases[0]`, and finally to null.
- The `size` method uses a hardcoded fallback size `{ x: 1280, y: 720 }` if neither the selected canvas nor the current screen size is available.
- The service assumes the `SceneTreeService` will correctly emit entity selection changes.

## Configuration
No configuration.
