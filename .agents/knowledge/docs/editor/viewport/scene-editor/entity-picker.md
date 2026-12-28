# EntityPicker (`src/editor/viewport/scene-editor/entity-picker.ts`)

This file implements the `EntityPicker` behaviour, which allows selecting a specific entity in the scene by rendering the scene once with entity indices encoded as color and reading back the pixel data asynchronously.

## Look here to
- How to change the entity selection logic when the mouse is clicked on an icon overlay.
- Where to modify the criteria for which entities are included in the picking pass (`skip` function).
- How to adjust the timeout before a recorded mouse press is dropped if no selection occurs.
- Where to change the texture size used for the picking pass rendering.

## Not here
- The core logic for managing the scene graph and entity selection events is in [editor/scene/tree/scene-tree.service.md](/editor/scene/tree/scene-tree.service.md).
- The definition of the scene structure and entity properties is in [editor/scene/tree/scene-tree.md](/editor/scene/tree/scene-tree.md).
- The main application entry point and initialization flow is in [main.md](/main.md).

## How it works
### Initialization and Event Setup
1. The `EntityPicker` constructor initializes a `renderTexture` and sets up a `Shader` using `ShaderSources.frag.entity_picker`.
2. It subscribes to `sceneTreeService?.onEntitySelected` to track the `current` selected entity.
3. It attaches the `onMouseDown` handler to the canvas to record the initial click position (`this.press`).

### Main Draw Loop Execution
1. `draw()` first polls `this.reader?.poll()` for pixel data; if data exists, `applyPick` is called with the decoded entity ID.
2. If `this.press` exists, it checks if the `boundingBehaviour?.mouseClaimed` or if the press is older than 500ms; if so, `this.press` is dropped.
3. It checks `this.iconAt?.(press.x, press.y)`: if an icon is found, `this.press` is dropped, and if selection is permitted and the icon is different from `this.current`, `sceneTreeService.onEntitySelected.emit(icon)` is called.
4. If no icon is found, `renderAndGetSelected(press.x, press.y)` is called to initiate the rendering pass and attempt selection.

### Rendering and Pixel Reading Flow
1. `renderAndGetSelected()` checks for shader availability and initializes `AsyncPixelReader` if necessary.
2. It refreshes the `renderTexture` if viewport dimensions mismatch `CanvasViewport.rendererWidth`/`CanvasViewport.rendererHeight`.
3. It sets up the rendering context (enabling depth test, disabling blending/culling).
4. It populates `this.pickedFrom` with a copy of the scene objects (`obs.slice()`).
5. It iterates over `PickOrder.of(obs, ...)` to build a list of pickable items, respecting visibility and entity types (skipping instanced meshes and particles).
6. For each pickable item, `drawPick` is called, which draws the item using the entity ID encoded in the color buffer.
7. After drawing all items, `this.reader.request(x, this.height - y)` requests the pixel data at the mouse coordinates.
8. `endPass()` concludes the rendering operation.

### Entity ID Processing Flow
1. `applyPick(id)` is called when pixel data is available.
2. It checks if `boundingBehaviour?.mouseClaimed` to ignore picks if a gizmo claimed the click.
3. It sets `this.selectedEntityId = id`.
4. It retrieves the potential entity from `this.pickedFrom` using the ID (adjusted for 1-based indexing).
5. It applies logic to potentially select the parent entity if the picked entity is transient, or the root instance if the entity is part of a prefab instance.
6. Finally, it emits the determined `selectedEntity` via `sceneTreeService.onEntitySelected.emit(selectedEntity)` if it differs from the `this.current` selection.

## Changing it
### Modifying Entity Selection Criteria
1. Modify the `skip` function passed to `PickOrder.of` within `renderAndGetSelected` to change which entities are ignored during the picking pass.
2. If the entity type logic needs refinement (e.g., how terrain chunks are handled), adjust the conditional checks inside `PickOrder.of`.

### Changing Icon Selection Priority
1. Modify the logic inside `draw()` where `this.iconAt?.(press.x, press.y)` is checked.
2. Adjust the condition `this.canSelectEntity() && icon !== this.current` to change when an icon selection overrides the rendering pass.

### Changing Texture Resolution
1. Update the hardcoded dimensions in the `constructor` when creating `this.renderTexture` if the default 1024x1024 is insufficient.
2. Ensure `refreshTexture` correctly reads `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight` if these values are expected to change dynamically.

## Contracts & pitfalls
- The entity ID returned by the pixel reader is 24-bit, where red holds the low byte (the entity index).
- The `applyPick` logic assumes that if `id > 0`, the entity exists at `this.pickedFrom[id - 1]`.
- The selection logic prioritizes icons over mesh picking, and mesh picking is superseded by gizmo claims (`boundingBehaviour?.mouseClaimed`).
- The selection process relies on `this.current` being correctly updated by the `sceneTreeService` subscription.
- `setMatrices` requires that the shader uses `ShaderUniformsEnum.U_MODEL_MATRIX` and expects the model matrix to be set for both `U_MODEL_MATRIX` and `"u_worldMatrix"`.

## Configuration
No configuration.
