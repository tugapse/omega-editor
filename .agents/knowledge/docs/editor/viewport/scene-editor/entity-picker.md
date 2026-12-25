# EntityPicker (`src/editor/viewport/scene-editor/entity-picker.ts`)

This class implements entity picking functionality by rendering the scene with entity indices encoded in color, reading back the pixel data asynchronously to determine which entity is under the mouse.

## Look here to
- How to change the entity selection logic when the mouse is clicked.
- Where to modify the criteria for skipping entities during the picking pass (e.g., locked or hidden entities).
- How to adjust the timeout for dropping a mouse press if the picking pass is delayed.
- Where to hook custom logic to handle selection based on canvas coordinates before rendering.

## Not here
- The core logic for managing the scene tree and entity selection events is in [editor/scene/tree/scene-tree.service.md](/editor/scene/tree/scene-tree.service.md).
- The definition of scene entities and their transforms is found in [editor/scene/tree/scene-tree.md](/editor/scene/tree/scene-tree.md).
- The main application entry point and overall setup is in [main.md](/main.md).

## How it works
### Mouse Down Event Capture
1. `onMouseDown` captures the mouse click coordinates (`press`) when the left button (button 0) is pressed, recording the position and time.

### Draw Loop Execution and Pixel Reading
1. `draw` is called every frame.
2. It first attempts to read pixel data using `reader?.poll()`. If data is returned, `applyPick` is called using the decoded entity ID.
3. If no pixel data is available, it checks if a `press` event exists.
4. If `press` exists, it checks if the `boundingBehaviour?.mouseClaimed` or if the press is older than 500ms; if so, `press` is cleared and the function returns.
5. It checks `iconAt?.(press.x, press.y)`: if an icon is present, `press` is cleared, and if selection is permitted and the icon is different from `this.current`, `sceneTreeService.onEntitySelected.emit(icon)` is called.
6. If no icon is present, it calls `renderAndGetSelected(press.x, press.y)` to initiate the picking pass. If this returns true, `press` is cleared.

### Initiating the Picking Pass
1. `renderAndGetSelected` checks for shader availability and initializes `AsyncPixelReader` if necessary.
2. It calls `refreshTexture()` to ensure the rendering texture matches current viewport dimensions.
3. It sets up WebGL state (enabling depth test, disabling blending/culling).
4. It retrieves the list of objects (`obs`) from the parent scene.
5. It filters these objects using `PickOrder.of` to create `pickable` items, skipping hidden or locked entities, and ignoring instanced meshes for transient objects.
6. It iterates over `pickable`, adjusting depth functions (`gl.depthFunc`) based on the item's `flat` property, and calls `drawPick` for each item.
7. After drawing, it sets the shader uniform `u_entity_id` to 0.
8. Finally, it requests the pixel data at the mouse coordinates using `this.reader.request(x, this.height - y)` and ends the pass.

### Processing Pixel Data
1. `applyPick` receives the decoded entity ID.
2. It checks if the gizmo claimed the click (`boundingBehaviour?.mouseClaimed`); if so, it returns immediately.
3. It sets `this.selectedEntityId` to the ID.
4. It checks `canSelectEntity()`. If permitted, it determines the `selectedEntity` by indexing into `this.pickedFrom`.
5. It applies logic to potentially select the parent entity if the selected entity is transient, and then checks if the entity is part of a prefab instance to ensure the root instance is selected if applicable.
6. If the resulting `selectedEntity` is different from `this.current`, it emits the selection via `sceneTreeService.onEntitySelected.emit(selectedEntity)`.

## Changing it
### Changing the Picking Pass Filtering Logic
1. Modify the predicate function passed to `PickOrder.of` inside `renderAndGetSelected` to change which entities are considered pickable.
2. If you need to change how transient entities are handled during picking, modify the logic inside `applyPick` where `selectedEntity?.transient` is checked.

### Modifying Selection Permissions
1. Adjust the logic within `canSelectEntity` to change the conditions under which entity selection is allowed (e.g., changing the required key state or checking `sceneTreeService`).

## Contracts & pitfalls
- The entity ID read from the pixel is 24-bit, with red being the low byte used for encoding.
- The selection process relies on `this.pickedFrom` containing a slice of the scene objects (`obs.slice()`) at the time `renderAndGetSelected` is called.
- The selection logic in `applyPick` has specific precedence: icon selection > terrain chunk selection > prefab instance root selection.
- The `setMatrices` method forces `u_worldMatrix` to match `u_modelMatrix` to ensure consistency with the vertex shader.
- The `AsyncPixelReader` must be properly initialized and destroyed via `destroy()` to prevent resource leaks.

## Configuration
No configuration.
