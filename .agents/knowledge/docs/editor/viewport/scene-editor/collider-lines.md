# ColliderLines (`src/editor/viewport/scene-editor/collider-lines.ts`)

This file is responsible for generating the wireframe representation (lines) for various 3D collider shapes defined by `ColliderShape`.

## Look here to
- How to generate the wireframe lines for a "box" collider shape.
- What the line segments look like for a "sphere" collider.
- How to construct the wireframe for a "capsule" or "cylinder" collider.
- Where to find the definition of `ColliderShape` used in the static `of` method.

## Not here
- The definition of `ColliderShape` itself: found in `omega-game-engine`.
- The implementation of the `circle` helper function: it is private to this class.

## How it works
### Generating lines from ColliderShape
1. The static method `ColliderLines.of(shape)` is called with a `ColliderShape`.
2. A `switch` statement checks `shape.type`.
3. If `shape.type` is "box", it calculates the 12 edges of the box using a local helper function `c` applied to the shape's `halfExtents`.
4. If `shape.type` is "sphere", it calls `ColliderLines.circle` three times to generate the wireframe.
5. If `shape.type` is "capsule", it constructs a mix of hardcoded line segments and calls `ColliderLines.circle` multiple times.
6. If `shape.type` is "cylinder", it constructs a mix of hardcoded line segments and calls `ColliderLines.circle` twice.
7. If `shape.type` is anything else, it returns an empty array.

### Generating a circle approximation
1. The private static method `ColliderLines.circle` iterates `n` times (default 32).
2. In each iteration, it calculates an angle `t` between `from` and `to`.
3. It calculates a 3D point `p` by offsetting the center `c` along the specified axes `a` and `b` using cosine and sine of `t` scaled by the radius `r`.
4. The point `p` is added to the resulting `Line`.

## Changing it
### Modifying the box wireframe structure
1. Modify the array returned by `ColliderLines.of` when `shape.type` is "box".
2. Adjust the coordinates passed to the local helper function `c` to change which vertices are connected.
3. Ensure the resulting array structure adheres to the `Line[]` type definition.

### Changing the circle approximation resolution
1. Modify the default value of `n` in the signature of `ColliderLines.circle`.
2. If changing the default is insufficient, update the `n` parameter when calling `ColliderLines.circle` within `ColliderLines.of` for "sphere", "capsule", or "cylinder".

## Contracts & pitfalls
- The `ColliderLines.of` method assumes `ColliderShape` has a `type` property that matches one of the implemented cases ("box", "sphere", "capsule", "cylinder").
- The `circle` method assumes the axes indices `a` and `b` are valid (0, 1, or 2) and distinct.
- The line segments generated for "box", "capsule", and "cylinder" are fixed based on the shape's local coordinates and do not account for any external transformation or offset applied to the collider.

## Configuration
No configuration.
