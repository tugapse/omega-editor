# SceneRaycast Spec (`src/editor/assets/explorer/scene-raycast.spec.ts`)

This file contains unit tests verifying the geometric intersection calculations and raycasting logic implemented in `SceneRaycast` for the asset explorer.

## Look here to
- verify the `SceneRaycast.triangle` function handles hits from both above and below a triangle.
- test `SceneRaycast.mesh` when the input mesh is subjected to translation and scaling via a matrix.
- check the fallback behavior of `SceneRaycast.dropPoint` when the scene contains no objects.
- confirm the expected output coordinates when `SceneRaycast.dropPoint` defaults to ground plane detection.

## Not here
- The implementation details of `SceneRaycast.triangle` or `SceneRaycast.mesh` themselves (these are tested here).
- The definition of the `SceneRaycast` class (its signature and description are elsewhere).

## How it works
### Testing triangle intersection
1. Call `SceneRaycast.triangle` with a ray origin, a direction vector, and three vertices of a quad.
2. Assert the returned distance is close to the expected value for hits from above or below.
3. Assert the returned distance is `Infinity` if the ray misses the triangle.

### Testing transformed mesh distance
1. Create a transformation matrix `m` using `mat4.fromRotationTranslationScale`.
2. Call `SceneRaycast.mesh` providing the quad, indices, transformation matrix, and ray origin/direction.
3. Assert the returned world distance matches the expected value after transformation.

### Testing dropPoint fallback
1. Initialize a scene object with an empty `objects` array.
2. Call `SceneRaycast.dropPoint` with the empty scene, a starting point, and a ray direction.
3. Assert the returned point's entity is `null` and its Y coordinate is close to 0 (ground plane).
4. Repeat step 2 with a different ray direction and assert the resulting point coordinates match the expected ground intersection.

## Changing it
### Modifying triangle intersection tests
1. Adjust the input coordinates (origin, direction, vertices) in the `it('hits a triangle from either side', ...)` block.
2. Update the expected return values (`toBeCloseTo` or `toBe`) to reflect the new geometry.

### Testing specific mesh transformations
1. Modify the transformation matrix `m` creation in `it('measures world distance through a moved, scaled mesh', ...)` by changing the translation, scale, or rotation parameters passed to `mat4.fromRotationTranslationScale`.
2. Update the expected distance assertion in the same test case.

## Contracts & pitfalls
- The tests rely on the `gl-matrix` functions (`mat4`, `vec3`, `vec3.normalize`) behaving as expected for geometric calculations.
- `SceneRaycast.dropPoint` assumes that if no objects are present, the ground plane is at Y=0 for the specific test case setup.
- The test for mesh distance relies on the provided transformation matrix correctly mapping the quad vertices into world space.

## Configuration
No configuration.
