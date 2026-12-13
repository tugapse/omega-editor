# EntityPicker (`src/editor/behaviours/scene-editor/entitypick.behaviour.ts`)

This file implements the `EntityPicker` behaviour, which detects which `SceneEntity` is located under the mouse cursor by rendering the scene to a texture and reading back the pixel data.

## Look here to
- How to change the entity picking logic when the left mouse button is pressed?
- Where is the mechanism to skip certain entities during the picking pass?
- How to integrate a custom icon check that overrides mesh picking?
- How to ensure the picking system updates when the viewport size changes?
- How to modify the selection criteria (e.g., requiring Ctrl key)?

## Not here
- The definition of the entity selection event subscription: managed by [editor/services/scene-tree.service.md](/editor/services/scene-tree.service.md).
- The implementation of the rendering pipeline: handled by `RendererBehaviour` and related engine components.
- The definition of the picking shader sources: located in `ShaderSources.frag.entity_picker`.

## How it works
### Initializing the Picker
1. The `EntityPicker` constructor initializes a `Texture` and a `Shader` using `ShaderSources.frag.entity_picker`.
2. It subscribes to `sceneTreeService?.onEntitySelected` to track the `current` selection.
3. It attaches the `onMouseDown` handler to the canvas to capture the initial mouse press coordinates (`this.press`).

### Drawing and Picking Cycle
1. The `draw()` method first polls the `AsyncPixelReader` for a pixel result. If a pixel is available, `applyPick` is called with the decoded entity ID.
2. If a mouse press (`this.press`) exists and hasn't timed out or been claimed by a gizmo, the system checks for a custom icon hit (`this.iconAt`). If found, selection is triggered, and `this.press` is cleared.
3. If no icon is hit, `renderAndGetSelected` is called to perform the picking pass for the current mouse position.

### Performing the Picking Pass (`renderAndGetSelected`)
1. If not initialized, `super.initialize()` is called; otherwise, the `AsyncPixelReader` is instantiated if null.
2. `refreshTexture()` ensures the rendering texture matches the current `CanvasViewport` dimensions.
3. The rendering pass is started (`this.startPass`), enabling depth testing (`gl.DEPTH_TEST`, `gl.LESS`) and disabling blending/culling.
4. The system iterates over all objects (`obs`) in the scene, slicing them into `this.pickedFrom`.
5. For each object, if it is visible and not skipped, its geometry is rendered using the picker shader, setting `u_entity_id` to the object's index (`count`).
6. After rendering all objects, the `AsyncPixelReader` is instructed to request the pixel at the mouse coordinates (`this.reader.request(x, this.height - y)`).
7. The pass is ended (`this.endPass()`).

### Applying the Pick Result (`applyPick`)
1. If the `boundingBehaviour` has claimed the mouse, the pick is ignored.
2. The entity ID is set to `this.selectedEntityId`.
3. If the ID is greater than 0, the corresponding entity is retrieved from `this.pickedFrom`.
4. Logic checks if the entity is transient (selecting its parent) or if it's part of a prefab instance (selecting the instance itself).
5. If the resulting entity is different from `this.current`, `sceneTreeService.onEntitySelected.emit(selectedEntity)` is called.

## Changing it
### Changing the Entity Selection Criteria
1. Modify the `canSelectEntity` method to change the logic for `dontNeedControlToSelect` or check for different keyboard states.
2. If the selection logic needs to depend on the current state of the `SceneTreeService`, ensure it is accessible or passed into the constructor.

### Modifying the Picking Pass Geometry
1. Alter the loop inside `renderAndGetSelected` to change which objects are processed (e.g., adding a filter based on component presence).
2. Adjust the shader uniform setting (`this.shader.setFloat("u_entity_id", count)`) if the entity ID encoding needs to change from a simple count.

## Contracts & pitfalls
- The entity ID read from the pixel is 24-bit, with red being the low byte.
- The picking pass relies on `gl.DEPTH_TEST` being enabled and `gl.LESS` being the depth function to ensure nearer objects are picked over farther ones.
- If `this.boundingBehaviour?.mouseClaimed` is true, the pick result is discarded, even if a pixel was read.
- The selection logic prioritizes the icon hit, then the rendered mesh pick, and finally checks against the `current` selection from the scene tree.
- The `this.pickedFrom` array must be a slice of the scene objects (`obs.slice()`) to prevent subsequent modifications from affecting the pick result.

## Configuration
No configuration.
