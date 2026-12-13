# drop-raycast.spec.ts (`editor/components/asset-explorer/drop-raycast.spec.ts`)

This file contains unit tests verifying the geometric calculations performed by `drop-raycast` functions, specifically `rayTriangle`, `raycastMesh`, and `dropPoint`.

## Look here to
- verify the expected output of `rayTriangle` for various ray orientations and positions.
- test how `raycastMesh` calculates world distance when the mesh is transformed (moved/scaled).
- confirm the behavior of `dropPoint` when no objects are present in the scene.
- check the specific coordinate results returned by `dropPoint` for different ray directions.

## Not here
- Implementation details of `rayTriangle`: defined in `./drop-raycast`.
- Implementation details of `raycastMesh`: defined in `./drop-raycast`.
- Implementation details of `dropPoint`: defined in `./drop-raycast`.

## How it works
### Testing triangle intersection
1. Call `rayTriangle` with a ray origin, direction, and three vertices of a quad.
2. Assert the returned distance is close to the expected value (e.g., 5 or 3).
3. Assert the returned distance is `Infinity` if the ray misses the triangle entirely.

### Testing mesh intersection with transformation
1. Create a transformation matrix `m` using `mat4.fromRotationTranslationScale`.
2. Call `raycastMesh` using the quad geometry, the matrix `m`, and a ray origin/direction.
3. Assert the returned distance matches the expected world distance (e.g., 8).
4. Assert the returned distance is `Infinity` if the ray misses the transformed mesh.

### Testing dropPoint fallback behavior
1. Initialize a scene object with an empty `objects` array.
2. Call `dropPoint` with the empty scene and a ray.
3. Assert that the resulting entity is `null` and the point's Y coordinate is 0.
4. Call `dropPoint` again with a different ray direction and assert the resulting point coordinates match the expected values.

## Changing it
### Adjusting triangle intersection expectations
1. Modify the input coordinates (`quad` or `down`) used in the `it('hits a triangle from either side')` test case.
2. Update the expected values in the `expect(...).toBeCloseTo(...)` assertions accordingly.

### Modifying mesh transformation tests
1. Alter the transformation matrix `m` creation parameters (translation, scale).
2. Adjust the expected distance in the `it('measures world distance through a moved, scaled mesh')` test case to reflect the new transformation.

## Contracts & pitfalls
- The tests rely on the geometric functions in `./drop-raycast` behaving deterministically based on `gl-matrix` math.
- The `dropPoint` test assumes that an empty scene results in a specific fallback point calculation (Y=0).
- The test for `raycastMesh` assumes the input geometry (`quad`, `quadIdx`) is correctly defined for the expected results.

## Configuration
No configuration.
