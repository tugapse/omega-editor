# SkeletonGizmo (`src/editor/viewport/scene-editor/skeleton-gizmo.ts`)

This class is responsible for rendering the visual representation of a character's skeleton (bones and joints) within the viewport, and determining which bone is under the mouse cursor.

## Look here to
- How to draw the bones of a `PoseSkeleton` onto the viewport?
- Where to find the logic for detecting a bone hit based on mouse coordinates?
- How to clear the drawn skeleton visualization?
- What are the drawing constants like `JOINT_RADIUS` and `HIT_RADIUS`?

## Not here
- The definition of a `PoseSkeleton` structure: see [editor/animation/pose/pose-skeleton.md](/editor/animation/pose/pose-skeleton.md).
- The mechanism for projecting 3D world positions to 2D screen coordinates: see [editor/terrain/tools/terrain-overlay.md](/editor/terrain/tools/terrain-overlay.md).
- The definition of icons and scene entities: see ./scene-icons.md.

## How it works
### Rendering the Skeleton Frame
1. `update` is called with a `PoseSkeleton` and an optional `selected` entity.
2. `this.joints` is cleared.
3. `this.overlay.begin()` is called to start the drawing context.
4. The code iterates over `skeleton.bones`, projecting each bone's world position using `this.overlay.project()`.
5. A map `at` stores each bone entity paired with its projected 2D coordinates.
6. The code iterates over the map `at`. For each bone, it finds its parent (`above = skeleton.parentOf(bone)`).
7. If the parent exists and its coordinates are in `at`, the static method `SkeletonGizmo.bone` is called to draw the bone segment between the parent and the current bone.
8. If the bone's projected coordinates are within the viewport bounds, it is added to `this.joints`.
9. The mouse position is checked using `this.boneAt(Mouse.mousePosition.x, Mouse.mousePosition.y)` to find a potential hover target.
10. Finally, the code iterates over `this.joints`, drawing a circle (joint) at each bone's location, adjusting the radius and color based on whether the joint is the `hover` target or the `selected` target.

### Clearing the Gizmo
1. `clear()` is called.
2. `this.joints` is reset to an empty array.
3. If `this.shown` is true, `this.overlay.begin()` is called to finalize the drawing context.
4. `this.shown` is set to false.

## Changing it
### Adjusting Bone Hit Detection Sensitivity
1. Modify the constant `HIT_RADIUS` to change the pixel tolerance for clicking a bone joint.
2. Ensure that any calling code that relies on the current `HIT_RADIUS` is updated if the change affects expected selection behavior.

### Changing Bone Drawing Appearance
1. Modify the color constants (`BONE`, `BONE_LINE`, `SELECTED`, `SELECTED_LINE`) to change the visual style of the bones.
2. If the line width needs to change globally, modify the scaling factor `1.25 * this.overlay.pixelScale` within `update`.

## Contracts & pitfalls
- The `update` method relies on `skeleton.parentOf(bone)` returning the correct parent entity for proper bone drawing.
- The `boneAt` method uses `HIT_RADIUS` to determine selection; ensure this value is appropriate for the rendering scale.
- The `clear()` method must be called when the gizmo is no longer needed to prevent resource leaks in the `TerrainOverlay`.
- The `destroy()` method must be called to clean up the `TerrainOverlay` instance.

## Configuration
No configuration.
