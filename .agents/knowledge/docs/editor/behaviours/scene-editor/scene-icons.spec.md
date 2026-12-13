# scene-icons.spec.ts (`src/editor/behaviours/scene-editor/scene-icons.spec.ts`)

This file contains unit tests verifying the behavior of scene icon detection, frustum corner calculations, and light color representation within the scene editor context.

## Look here to
- verify if a `Camera` or `Light` entity correctly receives a scene icon using `hasSceneIcon`
- test the logic of `iconAt` to ensure it selects the nearest icon within a given coordinate set
- check the geometric correctness of `frustumCorners` output relative to camera parameters
- confirm that `lightColor` correctly translates a `Color` object into an 'rgb(...)' string representation

## Not here
- The implementation details of `Camera`, `Light`, or `SceneEntity` (these are defined in `omega-game-engine`).
- The actual rendering or scene interaction logic (this file only tests the supporting functions).

## How it works
### Testing entity icon visibility
1. Instantiate `Camera`, `Light('Ambient')`, and `DirectionalLight('Sun')`.
2. Assert that `hasSceneIcon` returns `true` for these types.
3. Instantiate `SceneEntity('Box')`.
4. Assert that `hasSceneIcon` returns `false` for this entity type.

### Testing icon selection via `iconAt`
1. Define two `SceneEntity` instances, `a` and `b`, and an array of icon definitions containing them.
2. Call `iconAt` with coordinates (108, 101) and assert the result is entity `b`.
3. Call `iconAt` with coordinates (99, 99) and assert the result is entity `a`.
4. Call `iconAt` with coordinates (200, 200) and assert the result is `null`.

### Testing `frustumCorners` geometry
1. Instantiate a `Camera` and set `fieldOfView` to 90 and position to (0, 0, 0).
2. Calculate corners using `frustumCorners(camera, 2, 10)`.
3. Calculate the center of the corners and assert its distance to the camera's forward vector scaled by 10 is near zero.
4. Assert the distance between corners[0] and corners[1] is close to 40.
5. Assert the distance between corners[1] and corners[2] is close to 20.

### Testing `lightColor` conversion
1. Instantiate a `Light('Ambient')` and set its `color` to (0.1, 0.05, 0.0, 1).
2. Assert `lightColor(light)` returns 'rgb(255, 128, 0)'.
3. Reset the light's color to (0, 0, 0, 1).
4. Assert `lightColor(light)` returns 'rgb(255, 255, 255)'.

## Changing it
### Adjusting icon visibility rules
1. Modify the logic within `hasSceneIcon` (in `./scene-icons`) to include a new entity type.
2. Update the test case in `scene-icons.spec.ts` to reflect the new entity type and expected `true` result.

### Changing the nearest icon selection logic
1. Modify the distance calculation or selection criteria within `iconAt` (in `./scene-icons`).
2. Update the test cases in `scene-icons.spec.ts` to reflect the new selection behavior or expected results.

## Contracts & pitfalls
- The `iconAt` function relies on the input `icons` array containing valid `SceneEntity` objects.
- The `frustumCorners` calculation assumes standard camera setup and relies on `gl-matrix` for vector math correctness.
- `lightColor` assumes the input `Color` object has valid components that map predictably to the RGB string output.

## Configuration
No configuration.
