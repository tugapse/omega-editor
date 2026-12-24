# StageMarks (`src/editor/ui/stage/stage-marks.ts`)

This file defines the `StageMarks` structure and the `StageMarksBuilder` class, which calculates visual outlines, handles, anchors, and guide lines for UI elements during the editing phase.

## Look here to
- determine the screen boundaries and selected/hovered entity outlines for the UI editor
- calculate the positions of resize handles for a selected `UiNode`
- generate the corner coordinates (anchors) of a node if it is not in layout mode
- incorporate snap lines into the visual marks displayed on the stage
- find the correct `UiCanvas` associated with a selected or hovered entity

## Not here
- The definition of `StageHandle` or `StageDrag` logic ([./stage-drag.md]).
- The structure or content of `SnapLines` ([./stage-snap.md]).
- The definition of `SceneEntity` or `UiNode` properties, other than those used in calculation.

## How it works
### Building StageMarks
1. Initialize `StageMarks` with screen dimensions derived from `UiViewport`.
2. Attempt to find the `UiCanvas` associated with the `selected` entity.
3. If a `hovered` entity exists and is different from `selected`, calculate and set `marks.hovered` using `StageMarksBuilder.outline` on the hovered node.
4. If no canvas or selected node is found, return the initialized marks immediately.
5. Calculate the node's transformation matrices (`own` and `space`) using `Affine.multiply`.
6. Calculate and set `marks.selected` using `StageMarksBuilder.outline` on the selected node.
7. Iterate through `RESIZE_HANDLES`; if the node's content does not fit its width or height, calculate the handle position using `Affine.apply` and push it to `marks.handles`.
8. If the node is not in layout mode (`!node.inLayout`), iterate through the node's corner points and calculate their screen positions using `Affine.apply` and push them to `marks.anchors`.
9. If `guides` are provided, iterate through `guides?.x` and `guides?.y`, calculating the corresponding line segments using `Affine.apply` and pushing them to `marks.guides`.
10. Return the fully constructed `StageMarks` object.

### Outlining a Node
1. Calculate the combined transformation matrix `m` by multiplying the `onScreen` matrix and the node's matrix.
2. Define the four corners of the node in local space: `[[0, 0], [node.width, 0], [node.width, node.height], [0, node.height]]`.
3. Map over these corners, apply the transformation `m` using `Affine.apply`, format the resulting coordinates to one decimal place, and join them into a space-separated string representing the polygon outline.

## Changing it
### Adjusting how resize handles are calculated
1. Modify the condition `(side.x && rect.fitWidth) || (side.y && rect.fitHeight)` within `StageMarksBuilder.build` to change when handles are suppressed.
2. If changing the logic, ensure the calculation of the handle position using `Affine.apply(own, ((side.x + 1) / 2) * node.width, ((side.y + 1) / 2) * node.height)` remains correct for the desired drag point.

### Changing anchor calculation for non-layout nodes
1. Modify the loop iterating over `[[rect.anchorMin.x, rect.anchorMin.y], ...]` inside `StageMarksBuilder.build`.
2. Adjust the coordinates used (e.g., using `rect.anchorMin` or `rect.anchorMax` differently) to change which corners are marked.

## Contracts & pitfalls
- The calculation of handles skips if `rect.fitWidth` or `rect.fitHeight` is true for the corresponding side, which is a hardcoded exclusion.
- The `outline` method relies on `Affine.apply` correctly transforming the four corners of the node; any change to the node's internal coordinate system requires verification here.
- The guide lines are constructed by projecting the guide coordinate onto the node's space (`space`) and then creating a vertical or horizontal line segment spanning the room dimensions.
- If `selected` or `hovered` entities are present but cannot be mapped to a `UiCanvas`, the function returns an incomplete `StageMarks` object.

## Configuration
No configuration.
