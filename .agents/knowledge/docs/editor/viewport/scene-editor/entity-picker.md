# EntityPicker (`src/editor/viewport/scene-editor/entity-picker.ts`)

This file implements the `EntityPicker` behaviour, which allows selecting a specific `SceneEntity` under the mouse cursor by rendering the scene and reading back the resulting pixel data asynchronously.

## Look here to
- How to change the entity selection logic when the mouse is clicked (e.g., ignoring certain entities).
- Where to modify the rendering pass to change how entity IDs are encoded into the texture color.
- How to adjust the timeout before a recorded mouse click (`this.press`) is dropped.
- How to hook into the selection process when an icon (like a light or camera) is drawn over the viewport.

## Not here
- The core logic for managing the scene graph and entity selection events: handled by [editor/scene/tree/scene-tree.service.md](/editor/scene/tree/scene-tree.service.md).
- The definition of the rendering pipeline or shader uniforms: handled by `omega-game-engine` types and `ShaderUniformsEnum`.
- The mechanism for reading pixels asynchronously: handled by `AsyncPixelReader`.

## How it works
### Initializing the Picker
1. The `EntityPicker` constructor creates a `Texture` and initializes a `Shader` using `ShaderSources.frag.entity_picker`.
2. It subscribes to `sceneTreeService?.onEntitySelected` to track the `current` selected entity.
3. It attaches the `onMouseDown` handler to the canvas to record the initial click position (`this.press`).

### Drawing and Picking Pass
1. `draw()` is called, which first polls the `AsyncPixelReader` for pixel data. If data is present, `applyPick` is called using the decoded entity ID.
2. If no pixel data is available, `draw()` checks if `this.press` exists. If the press is too old or `boundingBehaviour?.mouseClaimed` is true, the press is dropped.
3. If an `iconAt` handler returns an entity, that entity is selected, and `this.press` is cleared.
4. If no icon is present, `renderAndGetSelected(x, y)` is called to initiate the rendering pass.

### Rendering and Querying
1. `renderAndGetSelected` checks if the shader is initialized and creates an `AsyncPixelReader` if necessary.
2. It refreshes the `renderTexture` if viewport dimensions have changed.
3. It sets up WebGL state (enabling depth test, disabling blending/culling).
4. It iterates over `(this.parent as Scene)?.objects`, cloning them into `this.pickedFrom`.
5. For each visible object, it binds the necessary vertex/index buffers and draws the object using the picker's shader, setting the `u_entity_id` uniform to the object's count.
6. After drawing all objects, it requests the pixel at the mouse coordinates using `this.reader.request(x, this.height - y)`.

### Processing Pixel Result
1. `applyPick` receives the entity ID from the pixel read.
2. It checks if the gizmo claimed the click. If not, it sets `this.selectedEntityId`.
3. It determines the actual entity from `this.pickedFrom` using the ID (adjusted for 1-based indexing).
4. It applies logic to handle terrain chunk selection (checking `transient`) and prefab instance selection (`PrefabInstances.rootOf`).
5. Finally, it emits the determined `selectedEntity` via `sceneTreeService.onEntitySelected.emit()`.

## Changing it
### Changing the Entity Selection Criteria
1. Modify the `skip` function passed to the `EntityPicker` constructor (or set it directly if it's not passed in).
2. This function must return `true` if the entity should be ignored during the pick pass.
3. Ensure that the logic inside `applyPick` correctly handles the entity ID mapping when using the `skip` function.

### Modifying the Pick Pass Rendering
1. Update the fragment shader source (`ShaderSources.frag.entity_picker`) to change how the entity index is encoded into the color output.
2. If changing the encoding, update the pixel decoding logic in `applyPick` (currently reads 24-bit ID: `pixel[0] + pixel[1] * 256 + pixel[2] * 65536`).
3. If the encoding changes, the `this.shader` must be re-initialized or updated.

### Altering Icon Selection Priority
1. Modify the `iconAt` function provided during setup.
2. If the icon selection should override the rendering pass, ensure the logic in `draw()` correctly handles the early exit when `icon` is present.

## Contracts & pitfalls
- The entity ID read from the pixel is 24-bit, with the red channel holding the low byte of the index.
- The entity index returned from the shader is 1-based (0 means no entity picked).
- The `applyPick` logic assumes that if an entity is transient, the selection should bubble up to its parent's parent entity.
- The selection logic prioritizes the `iconAt` handler over the rendering pass result.
- The `renderAndGetSelected` pass relies on `this.parent` being a `Scene` object containing the `objects` array.
- The `setMatrices` method explicitly forces `u_worldMatrix` to match `u_modelMatrix` for consistency.

## Configuration
No configuration.
