# NewSceneSettings (`src/runtime/new-scene-settings.ts`)

This file defines the default starting configurations for new 2D and 3D scenes and provides logic to read and validate these settings from raw input data.

## Look here to
- what the default camera size is for a new 2D scene
- how to validate and apply settings for a new 3D scene
- where to find the default background color for a new 2D scene
- how to read scene settings from an arbitrary data object

## Not here
- The definition of `SettingLimits` or `SettingValues` (see `./setting-values.ts`).
- The specific structure of the input `data` object being read.

## How it works
### Reading 2D Scene Settings
1. Call `NewSceneSettings.readCamera2D(data)` to process input data.
2. `SettingValues.record(data)` converts the input into a record structure.
3. `NewSceneSettings.camera2D()` provides the base defaults.
4. `SettingValues.number` is used for `size`, respecting `CAMERA_2D_SIZE_LIMITS`.
5. `SettingValues.triple` is used for `background`, respecting the default range `[0, 1]`.

### Reading 3D Scene Settings
1. Call `NewSceneSettings.readScene3D(data)` to process input data.
2. `SettingValues.record(data)` converts the input into a record structure.
3. `NewSceneSettings.scene3D()` provides the base defaults.
4. `SettingValues.flag` is used for boolean settings (`sky`, `sun`, etc.).
5. `SettingValues.number` is used for `fieldOfView` and `farPlane`, respecting `SCENE_3D_LIMITS`.

## Changing it
### Adjusting 2D Scene Defaults
1. Modify the return value in `NewSceneSettings.camera2D()` to change the default `size` or `background`.
2. If limits need changing, update `CAMERA_2D_SIZE_LIMITS`.
3. Ensure `SettingValues.record` correctly handles the new structure if the input format changes.

### Modifying 3D Scene Defaults or Limits
1. Change the return value in `NewSceneSettings.scene3D()` to alter default boolean states or numeric values.
2. Update the `SCENE_3D_LIMITS` object to change the acceptable ranges for `fieldOfView` or `farPlane`.
3. If a new setting is added, update `Scene3DSettings` interface, the default in `scene3D()`, and add a corresponding call to `SettingValues` in `readScene3D()`.

## Contracts & pitfalls
- `readCamera2D` assumes the input `data` can be successfully processed by `SettingValues.record`.
- `readScene3D` assumes the input `data` can be successfully processed by `SettingValues.record`.
- The default range for `background` in `readCamera2D` is hardcoded as `[0, 1]` if the input is missing.
- `SCENE_3D_LIMITS` must correctly map to the keys of `Scene3DSettings` for validation to work.

## Configuration
No configuration.
