# GizmosBoxBehaviour (`src/editor/viewport/gizmos/gizmos-behaviour.ts`)

This file manages the visual representation and interactive manipulation (translation, rotation, scaling) of selected entities within the scene editor, handling mouse picking and drag operations.

## Look here to
- change the snapping behavior when dragging a translation gizmo while holding Alt
- modify the visual size or color of the bounding box for selected or hovered entities
- implement a new gizmo mode (e.g., shearing) by extending the switch in `drawGizmo`
- adjust the drag threshold required to initiate a drag operation
- change how the gizmo scales based on screen distance using `GizmoScale.onScreen`
- modify the logic for terrain stitching after a drag operation is completed

## Not here
- The core state management for gizmo mode or transform space is handled by [EditorService](/editor/core/editor.service.md).
- Terrain footprint calculations and snapping logic are defined in [TerrainPlacement](/editor/terrain/creation/terrain-placement.ts).
- The process of merging adjacent terrain patches is handled by [TerrainStitcher](/editor/terrain/creation/terrain-stitcher.ts).

## How it works
### Gizmo Rendering Flow
1. The `draw()` method is called, which first calls `handleGizmoInteraction()`.
2. `handleGizmoInteraction()` checks for mouse movement and polls the `AsyncPixelReader` to see if a handle was picked.
3. If a pick occurs, `applyHoveredHandle()` maps the ID to an internal string identifier.
4. If the mouse is moved and no handle is active, `refreshTexture()` ensures the picking texture is current, and `drawPickingGizmo()` renders the gizmo using the `pickingShader` to capture mouse coordinates.
5. If the mouse button is pressed and a handle is hovered, `activeHandle` is set, initiating interaction.
6. If the mouse is held down, `startDrag()` determines the appropriate drag handler (`TranslateDrag`, `ScaleDrag`, or `RotateDrag`) based on `gizmoMode`.
7. During a drag, the drag handler updates the entity's transform, potentially calling `snapTerrain()` if Alt is held.
8. When the mouse button is released, the drag ends; if the active handle was a translation gizmo, `stitchDroppedTerrain()` is called to stitch terrain if movement occurred.

### Gizmo Transformation Calculation
1. `updateGizmoTransform()` calculates the base transformation matrix (`_gizmoTransform`) based on whether `transformSpace` is `World` or `Local`.
2. It then scales this matrix using `GizmoScale.onScreen` to ensure the gizmo appears visually consistent regardless of camera distance.
3. This matrix is passed to `drawGizmo()`, which delegates drawing to the specific gizmo function (`drawTranslateGizmo`, etc.).

## Changing it
### Changing Gizmo Mode via Keyboard
1. Modify the `handleKeyboardInput()` method to check for new key presses.
2. Update the `GizmoMode` enum if a new mode is required.
3. Add a new case to the `switch` statement inside `drawGizmo()` to call the new drawing function.
4. Implement the new drawing function, ensuring it uses the correct helpers (`ConeHelper`, `ScaleBoxHelper`, etc.) and sets the appropriate colors/handles.

### Modifying Terrain Snapping Logic
1. Update the `snapTerrain()` method to change the threshold calculation or the logic passed to `TerrainPlacement.snap()`.
2. Ensure `Keybord.keyDown["alt"]` is correctly checked before calling `TerrainPlacement.others()`.
3. If the snapping logic changes, verify that the `TransformSpace` setting does not interfere with the expected coordinate system for snapping.

## Contracts & pitfalls
- The `GizmosBoxBehaviour` relies on `EditorService` to provide the current `gizmoMode` and `transformSpace` via subscriptions.
- Interaction relies heavily on the `AsyncPixelReader` successfully polling the GPU texture; failure to poll correctly will result in no handle detection.
- Dragging a translation gizmo triggers `stitchDroppedTerrain()`, which requires the entity to have a `TerrainBehaviour` and relies on `TerrainStitcher.stitch()` succeeding.
- The visual size of the gizmo is dynamically scaled using `GizmoScale.onScreen`, meaning visual size is dependent on the current camera view and viewport dimensions.
- The `setMatrices` method assumes the provided `Shader` object has the necessary uniform setters (`setMat4`).

## Configuration
No configuration.
