# Gizmo drags (`editor/viewport/gizmos/drag/gizmo-drag.spec.ts`)

This file contains unit tests verifying the operational correctness of various gizmo drag interactions (TranslateDrag, ScaleDrag, RotateDrag) within the viewport context.

## Look here to
- verify how `TranslateDrag` moves an entity when the camera is at different distances.
- check if `ScaleDrag` correctly doubles or halves the scale based on drag direction.
- confirm that `RotateDrag` applies the expected rotation angle when dragging along a ring.
- test the behavior of snapping functionality (`GizmoSnap`) during movement, rotation, and scaling.
- see how the system handles dragging when the camera moves away during an active drag operation.

## Not here
- The implementation details of `TranslateDrag`, `ScaleDrag`, or `RotateDrag` themselves (these are tested here).
- The core logic for camera projection or world-to-screen coordinate conversion (handled by `GizmoView`).
- The definition of `GizmoSnap` settings (though tested, the definition is elsewhere).

## How it works
### Moving entity under mouse
1. A `GizmoView` is created using `viewFrom` for a specified distance and camera direction.
2. A `SceneEntity` transform (`t`) is initialized with a specific scale.
3. The initial screen point (`from`) of the entity's world position is calculated using `view.toScreen(t.worldPosition)`.
4. A `TranslateDrag` is instantiated, and `drag.moveTo` is called with a calculated new screen point derived from the initial point plus an offset (e.g., 300, 40).
5. The final world position is checked against the expected screen displacement.

### Following mouse along an axis into distance
1. A `GizmoView` is created using `viewFrom` with a specific camera direction.
2. The initial screen point (`from`) is captured.
3. The screen direction vector (`d`) from the entity's world position towards the Z-axis is calculated.
4. A `TranslateDrag` is instantiated, and `drag.moveTo` is called using a calculated offset based on the normalized screen direction vector.
5. The final screen position is checked to ensure the displacement matches the expected distance (120).

### Following mouse on a plane
1. A `GizmoView` is created using `viewFrom` with a specific camera direction.
2. The initial screen point (`from`) is captured.
3. A `TranslateDrag` is instantiated, and `drag.moveTo` is called with fixed screen offsets (150, 60).
4. The final world position is checked to ensure the position matches the expected screen displacement, while the orthogonal axis remains zeroed.

### Scaling operation
1. A `GizmoView` is created using `viewFrom`.
2. An entity transform (`t`) is initialized with a starting scale.
3. The initial screen point (`pressed`) is captured.
4. A `ScaleDrag` is instantiated, and `drag.moveTo` is called using a screen offset proportional to the screen direction vector (`d`) and the pixel input.
5. The resulting `t.localScale[0]` is checked against the expected scaling factor (2 or 0.5).

### Turning operation
1. A `GizmoView` is created using `viewFrom`.
2. The initial screen point (`pressed`) is captured by targeting a point on the rotation ring.
3. A `RotateDrag` is instantiated, and `drag.moveTo` is called using a screen offset derived from the screen direction vector (`d`) and pixel input.
4. The resulting world rotation quaternion (`t.worldRotationQuat`) is compared against the expected rotation (e.g., $\pi/2$ radians).

### Snapping movement
1. A `GizmoSnap` instance is created with specific step values.
2. An entity transform (`t`) is set to a specific world position.
3. A `TranslateDrag` is instantiated, and `drag.moveTo` is called iteratively, passing the `snap` object.
4. The resulting world position is checked to ensure it aligns with the grid defined by the snap settings.

## Changing it
### Adjusting default drag distances
1. Modify the `DISTANCES` array at the top of the file to change the tested camera distances.
2. Update the corresponding `viewFrom` calls within the test suites if the change affects expected outcomes.

### Modifying snapping behavior
1. Change the values passed when instantiating `GizmoSnap` (e.g., `new GizmoSnap({ move: 0.5, rotate: 15, scale: 10 })`).
2. Update the expected values in the "in steps" tests to reflect the new snapping increments.

## Contracts & pitfalls
- The tests rely on `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight` being set correctly in `beforeAll`/`afterAll` for consistent projection calculations.
- The `handle` function relies on `view.gizmoSize(t.worldPosition)` returning a non-null value for the gizmo size calculation.
- The "stays where it was past the horizon" test assumes a specific behavior where movement beyond the horizon clamps the world position to $[0, 0, 0]$.
- The `GizmoSnap.clean` function must correctly handle `NaN` and non-numeric inputs as defined in the test case.

## Configuration
No configuration.
