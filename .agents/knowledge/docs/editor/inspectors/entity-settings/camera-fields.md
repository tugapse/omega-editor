# Camera Fields Settings (`editor/inspectors/entity-settings/camera-fields.ts`)

This file defines the structure and field configurations for camera-related settings within an entity inspector, differentiating between perspective and orthographic camera types.

## Look here to
- How do I modify the fields shown when the camera is set to perspective projection?
- Where can I change the default range or units for the 'fieldOfView' setting?
- How do I add a new setting field that only appears when 'targetTexture' is set?
- What are the available camera types that can be selected in the projection choice?

## Not here
- The definition of `CameraType` itself is in `omega-game-engine`.
- The implementation of the setting field types (`toggle`, `choice`, `number`, `amount`, `text`) is in `../settings/setting-fields`.
- The logic for how settings are retrieved or applied is handled by `SettingsTarget` in `../settings/settings-target`.

## How it works
### Defining Camera Settings Structure
1. The file initializes `CAMERA_SECTIONS`, an array of `SettingSection` objects, which dictates the UI layout.
2. The first section configures general camera properties, using conditional rendering logic:
    - `field_of_view` (number) is shown only if `perspective(camera)` is true.
    - `view_height` (amount) is shown only if `orthographic(camera)` is true.
    - `near` (amount) is shown only if `perspective(camera)` is true.
    - `far` (amount) is shown unconditionally.
3. The second section configures texture-specific camera properties, using conditional rendering logic:
    - `texture_name` (text) is shown unconditionally.
    - `width` and `height` (amount) are shown only if `toTexture(camera)` is true.

## Changing it
### Adjusting Orthographic Camera Parameters
1. Modify the `amount` field for `view_height` within the first `SettingSection`.
2. Adjust the minimum/maximum values or the `hint` property for the field.
3. Ensure the `when: orthographic` condition remains correct if the camera type logic changes.

### Adding a New Texture Dimension Setting
1. Add a new `amount` or `number` field to the second `SettingSection`.
2. Apply the `when: toTexture` condition to the new field to ensure it only appears when a texture target is active.
3. Update any necessary documentation or catalog keys referenced in the field's hint.

## Contracts & pitfalls
- The rendering of fields like `field_of_view` and `view_height` is strictly dependent on the boolean results of `perspective(camera)` and `orthographic(camera)`, which rely on `camera.get('cameraType')`.
- The texture fields (`width`, `height`) are only visible if `camera.get('targetTexture')` is truthy.
- The field definitions rely on the `CameraType` enum from `omega-game-engine` being correctly imported and used in the `choice` field.

## Configuration
No configuration.
