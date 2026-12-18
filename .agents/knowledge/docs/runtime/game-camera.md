# GameCamera (`src/runtime/game-camera.ts`)

This file provides static utility methods for managing and configuring the primary camera used within a game scene.

## Look here to
- determine which camera should be active based on game state and scene entities
- adjust a camera's aspect ratio to match a specific screen resolution
- find the currently designated main camera within a set of scene entities

## Not here
- The definition of `Camera` or `SceneEntity`: these are imported from `omega-game-engine`.
- The logic for setting the main camera: this is handled by `Camera.setMainCamera` (implied by documentation).

## How it works
### Determining the active camera
1. Check if the game is `running` AND if the `current` camera exists, is `active`, AND is present in the `objects` array. If true, return `current`.
2. Otherwise, call `Camera.findMain(objects)` to retrieve the main camera from the scene entities.

### Fitting the camera to screen dimensions
1. Check if `width` or `height` are non-positive, or if the camera's current aspect ratio is effectively equal to the target aspect ratio (within $10^{-6}$). If any of these conditions are true, return immediately.
2. Set `camera.aspectRatio` to `width / height`.
3. Call `camera.updateProjectionMatrix()` to apply the new aspect ratio.

## Changing it
### Changing camera selection logic
1. Modify the conditional check inside `GameCamera.pick` to alter when `current` camera is prioritized over the result of `Camera.findMain`.
2. Ensure any changes align with the expected behavior of `Camera.findMain` as defined in `omega-game-engine`.

### Altering aspect ratio fitting thresholds
1. Change the tolerance value (`1e-6`) in `GameCamera.fit` to adjust how strictly the aspect ratio must match before the function returns early.

## Contracts & pitfalls
- `GameCamera.pick` relies on `Camera.findMain` correctly identifying the main camera if the `current` camera is not active or present.
- `GameCamera.fit` assumes that if the aspect ratio is not changed, calling `updateProjectionMatrix()` is unnecessary or harmless.
- The `current` camera passed to `GameCamera.pick` must be a valid instance of `Camera` or `null`/`undefined`.

## Configuration
No configuration.
