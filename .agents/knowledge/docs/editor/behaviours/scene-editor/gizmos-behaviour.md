# GizmosBoxBehaviour (`src/editor/behaviours/scene-editor/gizmos-behaviour.ts`)

This file manages the visual representation and interactive manipulation (translation, rotation, scaling) of selected entities within the scene editor using graphical gizmos.

## Look here to
- How to change the default gizmo mode (Translate, Rotate, Scale) via keyboard input.
- Where to modify the visual appearance or size of the bounding boxes and gizmos.
- How to implement custom logic for handling terrain snapping when an entity is translated.
- Where to hook into the gizmo interaction loop to change how dragging starts or ends.
- How to adjust the camera projection logic affecting gizmo screen size calculation.

## Not here
- The definition of the entity's mesh data or bounding box calculation: handled by `MeshData`.
- The core rendering pipeline setup: managed by the base `RendererBehaviour` class.
- The logic for terrain interaction beyond snapping: handled by `../../scene/terrain-snap`.

## How it works
### Initialization and Setup
1. The `GizmosBoxBehaviour` is initialized, setting up the primary `Shader` and a separate `pickingShader` for raycasting interaction.
2. It subscribes to changes in `EditorService.gizmoMode` and `EditorService.transformSpace` to keep its internal state synchronized.
3. `createMesh()` is called to set up the rendering geometry (though the implementation is empty, it's the designated entry point for mesh creation).

### Drawing the Gizmos
1. `draw()` is the main entry point, which first calls `handleGizmoInteraction()`.
2. If a `selectedBoundingBox` exists, it draws the bounding box using `drawBoundingBox()`.
3. If a `selectedEntity` exists, it calls `drawGizmo()`, which switches based on `gizmoMode` to call `drawTranslateGizmo()`, `drawScaleGizmo()`, or `drawRotateGizmo()`.
4. These drawing methods use `setMatrices()` to apply the entity's transform and the calculated gizmo transform before drawing the respective helper shapes (cones, planes, tori, scale boxes).

### Handling Interaction (Picking and Dragging)
1. `handleGizmoInteraction()` checks for mouse movement and polls the `AsyncPixelReader` to see if a gizmo handle was picked (`picked`).
2. If a pick occurs, `applyHoveredHandle()` sets the `hoveredHandle`.
3. If the mouse button is pressed and no handle is active, `activeHandle` is set to `hoveredHandle`, initiating a drag.
4. During a drag, `dragTranslateEntity()`, `dragScaleEntity()`, or `dragRotateEntity()` is called based on `activeHandle` to update the entity's transform.
5. When the mouse button is released, the drag ends, and if translating terrain, `stitchDroppedTerrain()` is called.

### Terrain Snapping Flow
1. When translating a terrain entity (`dragTranslateEntity()` when `isPlanar` is true), the intersection point is calculated.
2. `snapTerrain(position)` is called, which checks for nearby terrains using `otherTerrains` and applies `snapPosition` if `Keybord.keyDown['alt']` is held.
3. If the drag ends, `stitchDroppedTerrain()` is called to finalize the terrain merge using `stitchTerrain`.

## Changing it
### Changing Gizmo Mode via Keyboard
1. Modify the conditional checks within `handleKeyboardInput()` to map different keys to `GizmoMode` values.
2. Ensure that `this.editorService.setTransformSpace(this.transformSpace)` is called correctly when toggling `TransformSpace` via the 't' key.

### Customizing Gizmo Visuals
1. Adjust `this.gizmoSize` or `this.gizmoScale` in the class properties to change the overall size of the drawn gizmos.
2. Modify the color logic within `drawTranslateGizmo()`, `drawScaleGizmo()`, or `drawRotateGizmo()` by changing the `Colors` constants used for `activeHandle` vs `hoveredHandle`.

### Modifying Terrain Snapping Behavior
1. To change the snapping threshold, modify the calculation of `threshold` inside `snapTerrain()` by adjusting the multiplier or the hardcoded value `16`.
2. To change the terrain merging logic upon drop, modify `stitchDroppedTerrain()` by altering the condition check or the call to `stitchTerrain`.

## Contracts & pitfalls
- The interaction relies heavily on the `AsyncPixelReader` successfully polling for input; if polling fails or lags, interaction will be delayed.
- Terrain snapping (`snapTerrain`) is conditional on `Keybord.keyDown['alt']` being true during translation.
- Rotation logic in `dragRotateEntity()` depends on correctly calculating the plane normal and rotation axis based on `TransformSpace` and the entity's current orientation.
- The `setMatrices` method assumes `this.shader` is initialized and available when drawing.
- The `handleGizmoInteraction` logic relies on `Mouse.mousePosition` being updated correctly by the engine loop.

## Configuration
No configuration.
