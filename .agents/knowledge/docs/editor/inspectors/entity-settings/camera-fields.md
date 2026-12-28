# Camera Fields Settings (`editor/inspectors/entity-settings/camera-fields.ts`)

This file defines the structure and configuration fields for camera settings within the editor inspector, separating settings for perspective, orthographic, and texture-based cameras.

## Look here to
- How do I modify the available camera projection types (perspective vs orthographic)?
- Where can I adjust the range or units for the 'fieldOfView' or 'orthoSize' settings?
- How do I conditionally show or hide camera fields based on the camera type or if a target texture is set?
- What are the specific keys used for the texture dimensions (width/height) when `targetTexture` is active?

## Not here
- The definition of `CameraType` itself: defined in `omega-game-engine`.
- The implementation of the setting field types (`toggle`, `choice`, `number`, `amount`): defined in `../settings/setting-fields`.
- The logic for applying these settings to a target: handled by `SettingsTarget` in `../settings/settings-target`.

## How it works
### Defining Camera Sections
1. The `CAMERA_SECTIONS` array is initialized, containing two primary sections.
2. The first section defines core camera properties: `isMain`, `postProcessing`, `cameraType`, `fieldOfView`, `orthoSize`, `nearPlane`, and `farPlane`.
3. Conditional rendering logic is applied: `fieldOfView` and `nearPlane` are only visible if `perspective(camera)` is true; `orthoSize` is only visible if `orthographic(camera)` is true.
4. The second section, titled 'title.texture', is conditionally displayed only if `toTexture(camera)` is true, containing `targetTexture`, `targetWidth`, and `targetHeight`.

## Changing it
### Modifying Camera Projection Options
1. Update the `choice` field in the first section of `CAMERA_SECTIONS` to include new `CameraType` values.
2. If a new type requires unique fields, add a new entry to `CAMERA_SECTIONS` or modify the existing structure.
3. Ensure the corresponding conditional functions (`perspective`, `orthographic`, etc.) accurately reflect the new type's requirements.

### Adjusting Texture Field Visibility
1. Modify the `toTexture` predicate function to change when the texture settings section appears.
2. If changing the visibility logic, ensure the `amount` fields (`targetWidth`, `targetHeight`) correctly reference the `targetTexture` setting key.

## Contracts & pitfalls
- The `when` predicates (`perspective`, `orthographic`, `toTexture`) rely on the state retrieved via `camera.get()`. If the underlying `SettingsTarget` does not correctly store `CameraType` or `targetTexture`, the UI visibility will be incorrect.
- The `amount` fields for `fieldOfView` and `orthoSize` have specific minimum/maximum ranges (e.g., `fieldOfView` min is 10, max is 150); changing these requires validation against game engine constraints.
- The structure relies on the existence of `CameraType` from `omega-game-engine` being correctly imported and available.

## Configuration
No configuration.
