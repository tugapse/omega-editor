# StagePicking (`src/editor/ui/stage/stage-picking.ts`)

This file provides static methods for determining which UI elements are located under a specific point (picking) within the UI canvas hierarchy, handling transformations and selection logic.

## Look here to
- how to find all UI elements under a given pixel coordinate (x, y)
- how to select a specific `UiNode` from a list of detected hits, considering parent relationships
- how to check if one `SceneEntity` is contained within another entity's hierarchy
- how to verify if a point falls within a `UiNode`'s bounds after matrix transformation

## Not here
- The definition of `UiCanvas` or `UiNode` structure, which are imported from `omega-game-engine`.
- The logic for applying or inverting affine transformations, handled by `Affine` utilities.
- The definition of `SceneEntity` or its behavior retrieval, which is used in `choose`.

## How it works
### Finding all elements under a point
1. The `StagePicking.at` method iterates over the provided `canvases` in reverse order (last drawn first).
2. For each canvas, it inverts the canvas's on-screen affine transformation (`Affine.invert(canvas.onScreen)`).
3. It transforms the input pixel coordinates (x, y) into local canvas coordinates (u, v) using the inverted matrix.
4. It then iterates over the canvas's nodes in reverse order.
5. For each node, it checks if the local coordinates (u, v) fall within the node's clipping bounds (`node.clip`) AND if the point is contained within the node's transformed space using `StagePicking.contains`.
6. If both conditions are met, a `StageHit` is recorded.
7. The method returns the array of all recorded `StageHit`s.

### Choosing a selectable node
1. The `StagePicking.choose` method first checks if there are any hits; if not, it returns null.
2. If `deep` is true, it immediately returns the top-most node (`hits[0]?.node`).
3. Otherwise, it traverses up the parent chain starting from the top node (`top`) using `n = n.parent`.
4. During traversal, it checks if the current node's entity has a `UiControl` behaviour.
5. If a `UiControl` behaviour exists, it checks if the `selected` entity is different from the current node's entity AND if the `selected` entity is within the current node's entity using `StagePicking.isIn`.
6. If the condition in step 5 is met, it returns the top node (`top`); otherwise, it returns the current node (`n`).
7. If the traversal reaches the root without finding a suitable node, it returns the top node (`top`).

## Changing it
### Modifying how picking handles drawing order
1. Change the iteration order in `StagePicking.at` if the drawing order assumption (first drawn first) needs to be reversed.
2. If the logic for checking node visibility needs to change, modify the bounds check within the loop in `StagePicking.at`.

### Changing selection logic for `UiControl`
1. Modify the condition inside the `for` loop in `StagePicking.choose` to alter when a node is considered "selected" based on the `selected` entity.
2. If the traversal logic needs to change (e.g., stopping at the first parent that matches a criteria), adjust the loop condition or return logic in `StagePicking.choose`.

## Contracts & pitfalls
- `StagePicking.at` assumes that the first canvas in the input array is the bottom-most layer drawn.
- `StagePicking.choose` relies on the `UiControl` behaviour existing on the entity for selection logic to engage.
- `StagePicking.isIn` relies on the `SceneEntity.transform.parent` chain correctly reflecting the hierarchy up to the root.
- `StagePicking.contains` requires that `Affine.invert(matrix)` returns a valid transformation matrix for the check to proceed.

## Configuration
No configuration.
