# SkeletonGizmo (`src/editor/viewport/skeleton/skeleton-gizmo.ts`)

This file is responsible for rendering the visual representation of a character's skeleton (bones and joints) within the viewport, handling mouse interaction for selection, and calculating joint sizes based on bone lengths.

## Look here to
- how to change the visual appearance (colors, line thickness) of the bones and joints being drawn.
- where to modify the logic that determines the size of the joints based on bone length (`jointRadius`).
- how to implement custom logic for labeling a joint, specifically checking if a bone influences a mesh (`label` method).
- how to detect which bone a mouse click is interacting with (`boneAt`).

## Not here
- The structure or definition of a skeleton itself: defined in [editor/animation/pose/pose-skeleton.ts](/editor/animation/pose/pose-skeleton.md).
- The rendering context setup or projection logic: handled by [editor/terrain/tools/terrain-overlay.ts](/editor/terrain/tools/terrain-overlay.md).
- The internationalization strings used for labels: managed by [i18n/i18n.ts](/i18n/i18n.md).

## How it works
### Rendering the Skeleton Gizmo
1. The `SkeletonGizmo` is initialized with a `WebGL2RenderingContext` and creates a `TerrainOverlay`.
2. The `update` method is called with a `PoseSkeleton` and a `selected` entity.
3. If no `skeleton` is provided, `clear()` is called.
4. The `TerrainOverlay.begin()` context is obtained.
5. The code iterates over `skeleton.bones`, projecting each bone's world position to screen coordinates using `this.overlay.project()`, storing these in a map `at`.
6. It iterates over the map `at` to calculate bone lengths and determine parent-child relationships using `skeleton.parentOf(bone)`.
7. For each bone, if a parent exists and its screen position is available, the bone is drawn using `SkeletonGizmo.bone()`, checking if the parent bone is the currently `selected` entity.
8. The screen positions of all bones are collected into `this.joints`.
9. The mouse position is checked against the joints using `this.boneAt()` to determine `this.hovered`.
10. The appropriate joint radius is calculated using `SkeletonGizmo.jointRadius()` based on the collected bone lengths.
11. The code iterates over `this.joints`, drawing circles (joints) using `ctx.arc()`, with the radius adjusted if the joint is `hovered`.
12. Finally, if a joint is found that matches the `hovered` or `selected` entity, `this.label()` is called to draw the bone name.

### Clearing the Gizmo
1. The `clear()` method resets `this.joints` and `this.hovered` to null.
2. If `this.shown` is true, it calls `this.overlay.begin()` (Note: this appears to be a potential bug/misuse as `begin()` is typically for starting a draw pass, not cleaning up).
3. `this.shown` is set to false.

## Changing it
### Adjusting Joint Size Scaling
1. Modify the constant `JOINT_RADIUS` or `MIN_JOINT_RADIUS` at the top of the file.
2. If dynamic scaling is needed, adjust the calculation within `SkeletonGizmo.jointRadius()` by changing the multiplier `0.14` or the comparison logic.

### Changing Bone Rendering Style
1. Modify the color constants (`BONE`, `BONE_LINE`, `SELECTED`, `SELECTED_LINE`) to change the default appearance.
2. To change the bone shape, modify the logic inside `SkeletonGizmo.bone()`.

### Modifying Label Behavior
1. To change the condition under which a label appears, modify the check inside `SkeletonGizmo.label()`: `BoneInfluence.movesMesh(skeleton, entity)`.
2. If the label text needs to change when the condition is false, update the call to `tr('label.moves_no_mesh', { bone: entity.name })`.

## Contracts & pitfalls
- The `update` method relies on `skeleton.bones` containing entities whose `transform.worldPosition` can be successfully projected by `this.overlay.project()`.
- The `boneAt` method relies on `SceneIcons.at` correctly implementing collision detection within `HIT_RADIUS`.
- The `jointRadius` calculation uses the median bone length; if the `lengths` array is empty, it defaults to `Infinity` before being clamped, which might lead to unexpected large radii if not handled upstream.
- The `clear()` method calls `this.overlay.begin()` when `this.shown` is true, which might incorrectly start a rendering pass if the intent was to clear state.

## Configuration
No configuration.
