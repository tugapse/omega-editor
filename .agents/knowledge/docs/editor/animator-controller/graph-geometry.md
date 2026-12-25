# GraphGeometry (`src/editor/animator-controller/graph-geometry.ts`)

This file calculates the geometric positions (boxes and arrows) required to render the state graph structure defined in an `AnimatorControllerData`.

## Look here to
- How to calculate the position of the "any state" box relative to all defined states.
- How to determine the coordinates for an arrow connecting two specific states.
- Where to find the list of all boxes (including "any state") for a given controller.
- How to handle bidirectional transitions when drawing arrows between two states.
- How to find which graph box a specific screen coordinate (x, y) falls within.

## Not here
- The definition of `AnimatorControllerData` or `ANY_STATE` (these are imported from `omega-game-engine`).
- The logic for defining state transitions themselves (this file only reads the results).

## How it works
### Calculating all boxes
1. `GraphGeometry.boxes(c)` is called, which first calls `GraphGeometry.anyBox(c)` to find the position of the "any state" box.
2. `GraphGeometry.anyBox(c)` checks if `c.states` is empty; if so, it returns a default box. Otherwise, it finds the minimum X and Y of all states and calculates the "any state" box position relative to those minimums.
3. `GraphGeometry.boxes(c)` then combines the result of `anyBox` with the positions of all states from `c.states`.

### Calculating all arrows
1. `GraphGeometry.arrows(c)` iterates over every transition `t` in `c.transitions`.
2. It retrieves the corresponding `GraphBox` objects for `t.from` and `t.to` using a map built from `GraphGeometry.boxes(c)`.
3. It checks if the transition key (`t.from\u0000t.to`) has already been drawn to prevent duplicates.
4. It checks if a reverse transition exists (`back`) between the two states.
5. If valid and not drawn, it calls `GraphGeometry.arrow(a, b, back ? GraphGeometry.pairGap : 0, index)` to generate the arrow geometry.

### Calculating a single arrow
1. `GraphGeometry.arrow(a, b, offset, index)` calculates the vector between the centers of box `a` and box `b`.
2. It determines the normalized direction vector (`nx`, `ny`) and calculates an offset vector (`ox`, `oy`) based on the provided `offset`.
3. It uses `GraphGeometry.edge` to find the intersection points on the edges of both boxes.
4. It calculates the final coordinates (`x1`, `y1`, `x2`, `y2`) by moving from the box centers along the direction vector, adjusted by the offset and the edge intersection fractions.

### Finding a box at a point
1. `GraphGeometry.boxAt(boxes, x, y)` iterates through the provided `boxes` array in reverse order.
2. For each box, it checks if the input point `(x, y)` falls within the box's defined boundaries (`b.x` to `b.x + GraphGeometry.width` and `b.y` to `b.y + GraphGeometry.height`).
3. It returns the first box that contains the point, or `null` if none are found.

## Changing it
### Adjusting the spacing between bidirectional arrows
1. Modify `GraphGeometry.pairGap` static property to change the separation distance for arrows where both directions exist.
2. No other files need modification as this is a constant used directly in `GraphGeometry.arrows`.

### Changing how the "any state" box is positioned
1. Modify the logic within `GraphGeometry.anyBox(c)` to change how the X coordinate is calculated (e.g., using `Math.max` instead of `Math.min`).
2. If the calculation relies on state positions, ensure the state positions in `AnimatorControllerData` are consistent with the new logic.

## Contracts & pitfalls
- The `GraphGeometry.arrow` function assumes that if `dx` or `dy` is zero, the division by zero handling in `GraphGeometry.edge` (returning `Infinity`) will result in the correct edge intersection calculation.
- The `GraphGeometry.arrows` method relies on the uniqueness of the key `${t.from}\u0000${t.to}` to prevent drawing duplicate arrows between the same two states in the same direction.
- `GraphGeometry.boxAt` iterates backwards, meaning the last box in the provided array that contains the point will be returned; the order of boxes in the input array dictates precedence.

## Configuration
No configuration.
