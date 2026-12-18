# ScaleDrag (`src/editor/viewport/gizmos/drag/scale-drag.ts`)

This class implements the logic for scaling an entity along a specific axis within the editor viewport by tracking mouse movement relative to the viewport.

## Look here to
- How to change the scaling behavior when the mouse moves across different viewport areas?
- Where is the initial scale value captured when starting a scale drag operation?
- How to modify the scaling factor applied when `GizmoSnap` is active?
- What determines the screen direction used to calculate the scaling factor?

## Not here
- The definition of `Transform` or `TransformSpace` is located in other modules.
- The base drag functionality is handled by `GizmoDrag` ([./gizmo-drag.ts](/src/editor/viewport/gizmos/drag/gizmo-drag.md)).
- The specific axis definitions are in `./gizmo-axes.ts` ([./gizmo-axes.ts](/src/editor/viewport/gizmos/drag/gizmo-axes.md)).

## How it works
### Initializing ScaleDrag
1. A `ScaleDrag` instance is created, taking a `Transform`, pressed `ScreenPoint`, `GizmoView`, `TransformSpace`, and `AxisIndex`.
2. The initial local scale (`this.start`) of the `transform` is cloned and stored.
3. The screen direction (`this.direction`) is calculated by projecting the world position of the transform onto the screen using `view.screenDirection` applied to the axis direction derived from `GizmoAxes.world`. If the axis points at the camera, the direction defaults to `{ x: 0, y: -1 }`.

### Moving the Scale Drag
1. The `moveTo` method is called, receiving the current `view`, `mouse` position, and optional `snap`.
2. The current scale is cloned from `this.start`.
3. A scaling `factor` is calculated using `this.halfViewports(view, mouse, this.direction)` and raising 2 to that power.
4. The scale component corresponding to `this.axis` is multiplied by the calculated `factor`, potentially modified by `snap?.factor(factor)`.
5. The `transform.setLocalScale` method is called using the modified scale components.

## Changing it
### Adjusting the scaling factor calculation
1. Modify the logic within `this.halfViewports` (if it were accessible, though it is internal to `GizmoDrag` or derived from it) to change how the viewport distance translates to a scaling multiplier.
2. Ensure that the `moveTo` method correctly uses the new factor calculation, as it relies on the result of `this.halfViewports`.

### Changing the default direction for camera-facing axes
1. Modify the constructor logic where `this.direction` is set.
2. Change the fallback value `{ x: 0, y: -1 }` if the default behavior for camera-facing axes needs to change.

## Contracts & pitfalls
- The `transform` passed to the constructor must be the entity whose scale is intended to be modified.
- The calculation of `this.direction` relies on `view.screenDirection` correctly mapping world space to screen space for the given `TransformSpace`.
- The `moveTo` method assumes that `this.halfViewports` returns a value that, when used as an exponent for 2, produces the desired scaling effect (doubling/halving).
- The `snap?.factor(factor)` call must return a value compatible with multiplication on the scale components.

## Configuration
No configuration.
