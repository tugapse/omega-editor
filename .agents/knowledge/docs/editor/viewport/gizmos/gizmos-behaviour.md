# GizmosBoxBehaviour (`src/editor/viewport/gizmos/gizmos-behaviour.ts`)

This file manages the visual display and interactive manipulation (translation, rotation, scaling) of selected and hovered entities within the scene editor using various gizmo representations.

## Look here to
- How to change the gizmo mode (Translate, Rotate, Scale) via keyboard input.
- Where to modify the snapping behavior for gizmo drags when Ctrl is held.
- How to adjust the visual size or color of the bounding boxes and gizmos.
- How to implement custom logic when a gizmo handle is released (e.g., terrain placement).
- How to change the transform space used for gizmo operations (Local vs. World).

## Not here
- The definition of the core editor state management: see [editor/core/editor.service.md](/editor/core/editor.service.md).
- The logic for terrain footprint calculation and snapping: see [editor/terrain/creation/terrain-placement.ts](/editor/terrain/creation/terrain-placement.md).
- The terrain stitching execution logic: see [editor/terrain/creation/terrain-stitcher.ts](/editor/terrain/creation/terrain-stitcher.md).
- The main application entry point: see [main.md](/main.md).

## How it works
### Main Render Loop
1. `draw()` is called: It first calls `handleGizmoInteraction()`.
2. If `selectedBoundingBox` exists, it draws the selected entity's bounding box using `drawBoundingBox()`.
3. If `selectedEntity` exists, it calls `drawGizmo()` to render the active gizmo.
4. If `hoveredBoundingBox` exists, it draws the hovered entity's bounding box using `drawBoundingBox()`.

### Gizmo Interaction Flow
1. `handleGizmoInteraction()` checks for mouse movement and polls the `AsyncPixelReader` to detect if a gizmo handle was picked.
2. If a pick occurs and no handle is active, `applyHoveredHandle()` maps the ID to a string, setting `hoveredHandle`.
3. If the mouse button is pressed and no handle is active, `activeHandle` is set to `hoveredHandle`.
4. If the mouse button is held and `activeHandle` is set, `startDrag()` is called, which returns a specific drag handler (`TranslateDrag`, `ScaleDrag`, or `RotateDrag`).
5. The drag handler moves the gizmo, potentially calling `snapTerrain()` or the user-defined `place()` callback.
6. When the mouse button is released, the drag ends; if the active handle started with `GizmoMode.Translate`, `stitchDroppedTerrain()` is called.

### Gizmo Drawing Flow
1. `drawGizmo()` determines the correct drawing function based on `gizmoMode` (e.g., `drawTranslateGizmo()`).
2. `updateGizmoTransform()` calculates the necessary transformation matrix (`_gizmoTransform`) based on `transformSpace` (Local or World) and scales it based on screen distance using `GizmoScale.onScreen()`.
3. The specific drawing function (e.g., `drawTranslateGizmo()`) uses the calculated matrix to draw the relevant components (cones, planes, tori) using the appropriate helper objects (`coneHelper`, `planeHelper`, etc.).

## Changing it
### Changing Gizmo Mode via Keyboard
1. Modify the `handleKeyboardInput()` method to check for different keys or map keys to different `GizmoMode` values.
2. Ensure that the corresponding drawing function (`drawTranslateGizmo`, `drawScaleGizmo`, etc.) is correctly called within `drawGizmo()`.

### Customizing Drag Behavior on Release
1. Implement the `clicked` callback on the `GizmosBoxBehaviour` instance.
2. In `handleGizmoInteraction()`, if `!Mouse.mouseButtonDown[0]` and `this.drag` is null, the `clicked?.(this.pressedAt)` line will execute the custom logic.

### Modifying Terrain Snapping
1. Modify the `snapTerrain()` method to change the snapping logic or the `threshold` calculation.
2. Ensure `Keybord.keyDown["alt"]` is correctly checked if the Alt key is required for snapping.

## Contracts & pitfalls
- `setTargetEntity()` requires the entity to pass `GizmoTarget.isInWorld(entity)` to display the bounding box.
- `handleGizmoInteraction()` relies on `AsyncPixelReader` to poll for handle picks; failure to manage the reader state can lead to missed picks.
- `drawGizmo()` relies on `this.selectedEntity` being present to draw any gizmo.
- `setMatrices()` assumes `this.shader!` is available and correctly initialized before rendering.
- `stitchDroppedTerrain()` requires the entity to have a `TerrainBehaviour` attached to execute stitching.

## Configuration
No configuration.
