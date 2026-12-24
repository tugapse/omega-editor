# StageDrag (`src/editor/ui/stage/stage-drag.ts`)

This file defines the `StageDrag` class, which manages the logic for dragging and resizing a `UiNode` element within the editor stage, handling transformations and snapping interactions.

## Look here to
- How to implement a new type of drag interaction beyond 'move' or standard resizing.
- Where to modify the snapping behavior when dragging an element or handle.
- How to adjust the distance threshold (`reach`) for snapping interactions.
- How to change the calculation for maintaining aspect ratio during resizing.
- Where to find the definition of the directional handles (`StageHandle`).

## Not here
- The definition of the underlying UI elements being manipulated: `UiNode`, `UiBox`, `UiPoint` (from `omega-game-engine`).
- The specific snapping logic implementation: `StageSnap` (from `./stage-snap`).
- The full definition of the input node's transformation state: `node.space` and `node.matrix` (from `UiNode`).

## How it works
### Initializing StageDrag
1. The `StageDrag` constructor takes a `UiNode`, screen matrix (`onScreen`), the `handle` type, starting pointer position (`start`), available snap lines (`lines`), and an optional `reach`.
2. It calculates `this.toParent` by inverting the combined transformation of `onScreen` and `node.space` to map view coordinates to the parent's space.
3. It calculates `this.turn` by transforming the node's matrix relative to its space.

### Calculating Drag/Resize Result (`to`)
1. If `this.handle` is 'move', it calculates the movement vector in parent space and returns a `StageSnap.move` result.
2. If the handle is a resize handle, it determines the side vector using `StageDrag.side(this.handle)`.
3. It applies the inverse of `this.turn` to the movement vector to find the displacement (`lx`, `ly`) in the node's local space.
4. If `options.keepRatio` is true and the handle allows for scaling, it calculates a uniform scaling factor (`k`) based on the required width/height change.
5. It calculates the resulting box dimensions using `this.resized(width, height, side)`.
6. It checks if the node is straight (no rotation/scaling) and if `options.keepRatio` is false; if so, it returns a `StageSnap.resize` result. Otherwise, it returns a result with empty guides.

### Determining Handle Direction (`StageDrag.side`)
1. If the handle is 'move', it returns `{ x: 0, y: 0 }`.
2. Otherwise, it returns a `UiPoint` indicating the direction (e.g., `{ x: 1, y: 0 }` for 'e').

## Changing it
### Modifying the Aspect Ratio Constraint
1. Modify the logic inside `StageDrag.to` where `options.keepRatio` is checked.
2. Adjust the calculation of `k` within the `if (options.keepRatio && side.x && side.y)` block to change how scaling is derived.
3. Ensure that the resulting `width` and `height` are correctly passed to `this.resized`.

### Changing the Pivot Point for Resizing
1. Modify the `this.resized` method.
2. Change the calculation of `still` to alter which corner of the box remains fixed during the resize operation.

## Contracts & pitfalls
- The `StageDrag` constructor assumes that `node.space` and `node.matrix` are available and that `Affine.invert` will return a valid matrix or `Affine.identity()` as a fallback.
- The `to` method relies on `StageSnap.move` and `StageSnap.resize` to correctly interpret the resulting `UiBox` and snapping context.
- The check for straightness (`straight`) in `StageDrag.to` (`Math.abs(this.turn[1]) < 1e-6 && Math.abs(this.turn[0] - 1) < 1e-6 && Math.abs(this.turn[3] - 1) < 1e-6`) is a brittle check for non-transformed state; changes to node transformation logic might require updating this epsilon check.

## Configuration
No configuration.
