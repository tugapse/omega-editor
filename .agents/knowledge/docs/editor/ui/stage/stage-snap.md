# StageSnap (`src/editor/ui/stage/stage-snap.ts`)

This file provides static utility methods for calculating snapping points and applying snap logic when dragging or resizing UI elements within a stage environment.

## Look here to
- determine the coordinates where a dragged box should snap to the parent room or neighbors.
- implement the logic for resizing a box while snapping its edges to defined lines.
- find the function that calculates the nearest snap line for a given set of points within a reach distance.

## Not here
- The definition of `UiBox`, `UiNode`, or `UiPoint` structures; these are imported from `omega-game-engine`.
- The specific list of neighbors or the parent room dimensions; these are passed into the static methods.

## How it works
### Calculating Snap Lines
1. `StageSnap.lines(room, neighbours)`: Initializes `SnapLines` with the room's boundaries (0, room.x/2, room.x for X, and similarly for Y).
2. It then iterates over every `n` in `neighbours`, pushing the neighbor's edges (x, x + width/2, x + width) and (y, y + height/2, y + height) into the respective `lines.x` and `lines.y` arrays.
3. The resulting `SnapLines` object is returned.

### Moving a Box to Nearest Lines
1. `StageSnap.move(box, lines, reach)`: Calculates the nearest snap point for the box's three X-coordinates and three Y-coordinates using `StageSnap.nearest`.
2. If `nearest` returns a result for X, the box's X position is adjusted by the calculated offset (`x.by`); otherwise, it is rounded. The same logic applies to Y.
3. A `SnapResult` containing the potentially moved `box` and the lines it snapped to (`guides`) is returned.

### Resizing a Box to Nearest Lines
1. `StageSnap.resize(box, side, lines, reach)`: Initializes a mutable copy of the box (`out`) and an empty `SnapLines` object for guides.
2. It calls the helper function `along` for both 'x' and 'y'.
3. `along(at, size)`: Checks if the specified `side[at]` is non-zero. It calculates the target edge position. It then calls `StageSnap.nearest` on this edge.
4. If a hit occurs, the guide line is recorded. The box's position (`out[at]`) is adjusted by the offset (`by * side[at]`), and the corresponding size (`out[size]`) is increased/decreased by `by * side[at]`, ensuring the size is at least 1.
5. The final `SnapResult` containing the modified `box` and `guides` is returned.

### Finding Nearest Snap Point
1. `StageSnap.nearest(points, lines, reach)`: Iterates through every `line` in `lines` and every `p` in `points`.
2. It checks if the absolute difference between `line` and `p` is within `reach`.
3. If within reach, it updates `best` if it is the first match or if the current difference (`Math.abs(line - p)`) is smaller than the best difference found so far.
4. The best match, or `null`, is returned.

## Changing it
### Adjusting the snap calculation tolerance
1. Modify the `reach` parameter usage in `StageSnap.move` and `StageSnap.resize` to change the maximum distance for snapping.
2. If the tolerance needs to be dynamic, the `reach` parameter must be sourced from a configuration or state object passed into the methods.

### Modifying how box position is updated after snapping
1. Change the calculation within `StageSnap.move` where `box.x` and `box.y` are updated based on the result of `StageSnap.nearest`.
2. Ensure that if the snap calculation is bypassed, the fallback logic (`Math.round(box.x)`) still meets required precision standards.

## Contracts & pitfalls
- `StageSnap.lines` assumes `room` and `neighbours` are valid inputs where coordinates are defined.
- `StageSnap.move` relies on `StageSnap.nearest` correctly identifying the closest line within `reach`; if no line is within reach, the box position defaults to rounding the original position.
- `StageSnap.resize` enforces a minimum size of 1 for the dimension being resized (`Math.max(1, ...)`).
- The `side` parameter in `StageSnap.resize` dictates the direction of change (-1 for left/top, 1 for right/bottom, 0 for no change).

## Configuration
No configuration.
