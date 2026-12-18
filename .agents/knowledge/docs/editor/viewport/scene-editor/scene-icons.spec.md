# SceneIconsSpec (`src/editor/viewport/scene-editor/scene-icons.spec.ts`)

This file contains unit tests verifying the logic of scene icon detection, point-in-icon collision, frustum corner calculation, and light color conversion within the scene editor context.

## Look here to
- verify which entity types are correctly flagged as having a scene icon (Camera, Light, DirectionalLight).
- test the `SceneIcons.at` function to see which entity is selected given a 2D click coordinate.
- confirm that `SceneIcons.frustumCorners` calculates the correct spatial corners based on camera parameters.
- check the `SceneIcons.lightColor` conversion logic for light color representation.

## Not here
- The implementation details of `SceneIcons` itself (it is being tested).
- The definitions for `Camera`, `Light`, `DirectionalLight`, or `SceneEntity` (these are imported from `omega-game-engine`).

## How it works
### Testing entity icon detection
The test verifies that `SceneIcons.has()` returns true for `Camera`, `Light`, and `DirectionalLight` instances, but false for a generic `SceneEntity`.

### Testing icon collision detection
The test calls `SceneIcons.at(icons, x, y)` with a predefined list of icons. It asserts that the function returns the entity closest to the provided `(x, y)` coordinates, or `null` if the point is outside the tested area.

### Testing frustum corner calculation
The test instantiates a `Camera`, sets its `fieldOfView` and position, and calls `SceneIcons.frustumCorners(camera, 2, 10)`. It then verifies that the resulting corners are positioned correctly relative to the camera's forward vector and that the distances between corners match expected geometric calculations.

### Testing light color conversion
The test calls `SceneIcons.lightColor(light)` on a `Light` instance. It asserts that the function correctly converts the input `Color` components into a specific 'rgb(r, g, b)' string format, maintaining hue while adjusting brightness.

## Changing it
### Adjusting entity type recognition
If you need to include a new entity type in the scene icon detection, modify the `it('lights and cameras get an icon, other entities do not', ...)` test case by adding an assertion for the new entity type using `SceneIcons.has()`.

### Modifying collision detection tolerance
To change how proximity is calculated in `SceneIcons.at`, modify the `it('a click picks the nearest icon within reach', ...)` test case, specifically by adjusting the coordinates used in the `expect` calls to test different proximity scenarios.

## Contracts & pitfalls
- `SceneIcons.has()` relies on specific class instances (`Camera`, `Light`, `DirectionalLight`) being passed to correctly return true.
- `SceneIcons.at()` assumes the input `icons` array contains valid `SceneEntity` objects with defined `x` and `y` coordinates.
- `SceneIcons.frustumCorners()` relies on the `Camera` object having a valid `transform` and `fieldOfView` set for accurate geometric output.
- `SceneIcons.lightColor()` expects the input `Light` object to have a valid `color` property of type `Color`.

## Configuration
No configuration.
