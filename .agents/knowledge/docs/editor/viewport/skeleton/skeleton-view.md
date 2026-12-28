# SkeletonView (`editor/viewport/skeleton/skeleton-view.ts`)

This class manages the visual representation and interaction logic for displaying skeletons within the Scene view, handling gizmo drawing and influence painting.

## Look here to
- How to draw the bones for a specific frame given a posed skeleton and selection state?
- Where is the logic to determine the skeleton when only a `SceneEntity` is selected but no `PoseSkeleton` is provided?
- How do I hook into the rendering pipeline to draw the influence painter after the scene is drawn?
- What methods should I call to properly initialize and clean up the visual components (`SkeletonGizmo`, `InfluencePainter`)?

## Not here
- The definition of a skeleton structure: detailed in [editor/animation/pose/pose-skeleton.md](/editor/animation/pose/pose-skeleton.md).
- The logic for finding a skeleton from a selected entity: handled by `SkeletonFinder`.
- The implementation details of the visual gizmo: contained within `SkeletonGizmo`.

## How it works
### Initialization
1. The `SkeletonView` constructor initializes `SkeletonGizmo` and `InfluencePainter` using the provided `WebGL2RenderingContext`.

### Updating the View State
1. The `update(posed, selected, on)` method is called to refresh the view state.
2. `this.selected` is set to the provided `selected` entity.
3. `this.paints` is set to the provided `on` boolean.
4. `this.skeleton` is set to `posed` if provided; otherwise, if `on` is true, it calls `this.finder.of(selected)` to find a skeleton for the selected entity.
5. `this.gizmo.update(this.skeleton, selected)` is called to update the gizmo based on the current skeleton and selection.

### Rendering the Influence
1. The `paint()` method is called after the scene drawing is complete.
2. If `this.paints` is true, `this.painter.draw()` is called, using `this.skeleton` and determining the target for painting via `this.gizmo.hovered` or `this.selected`.

## Changing it
### Changing the skeleton finding logic
1. Modify the `SkeletonView` constructor if the `SkeletonFinder` needs new dependencies.
2. Update the call to `this.finder.of(selected)` within `update` if the fallback logic needs to change.
3. Ensure any changes to `SkeletonFinder` are reflected in its own documentation.

### Modifying the painting target
1. Adjust the logic inside `paint()` if the target for painting needs to be derived differently than `this.gizmo.hovered ?? this.selected`.
2. Ensure `InfluencePainter` is correctly initialized if its dependencies change.

## Contracts & pitfalls
- The `update` method must be called before `paint()` to ensure `this.skeleton` and `this.paints` are correctly set.
- The `paint()` method relies on `this.paints` being true to execute drawing logic.
- The `SkeletonGizmo` and `InfluencePainter` must be properly destroyed via `destroy()` to prevent resource leaks.

## Configuration
No configuration.
