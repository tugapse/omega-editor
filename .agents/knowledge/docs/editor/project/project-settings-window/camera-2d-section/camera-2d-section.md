# ProjectCamera2DSection (`editor/project/project-settings-window/camera-2d-section/camera-2d-section.ts`)

This component renders the user interface for configuring the initial 2D camera settings within the project settings window.

## Look here to
- modify how the camera size is updated when the user interacts with the NumberInput
- change the logic for reading the background color from an input event
- update the default size limits for 2D camera settings
- alter the structure of the `Camera2DSettings` object being saved via `ProjectSettingsService`

## Not here
- The definition of `Camera2DSettings` and `CAMERA_2D_SIZE_LIMITS` are in [runtime/new-scene-settings.md](/runtime/new-scene-settings.md).
- The implementation of color parsing is handled by [runtime/hex-color.ts](/runtime/hex-color.ts).
- The mechanism for service interaction is defined in [project-settings.service.md](/project-settings.service.md).

## How it works
### Rendering the Camera 2D Section
1. The component initializes by injecting `ProjectSettingsService` and loading localized strings via `scoped`.
2. It reads the current 2D camera settings using `this.project.settings().camera2D`.
3. The template renders inputs, calling `setSize` on size change events and `setBackground` on background color input events.
4. `setSize` calls `NumberInput.read` to validate input against `CAMERA_2D_SIZE_LIMITS` before calling `this.change`.
5. `setBackground` reads the hex color from the input element and calls `this.change`.
6. `this.change` merges the new partial settings into the existing camera2D settings and updates the service via `this.project.change`.

## Changing it
### Adjusting Size Validation
1. Modify `CAMERA_2D_SIZE_LIMITS` in [runtime/new-scene-settings.md](/runtime/new-scene-settings.md) to change the constraints.
2. Update the `setSize` method in this file if custom validation logic beyond `NumberInput.read` is required.

### Changing Color Input Handling
1. Modify the `setBackground` method to use a different parsing utility instead of `HexColor.read`.
2. If the input element type changes, update the type assertion in `setBackground` to match the new element type.

## Contracts & pitfalls
- The component relies on `ProjectSettingsService` to provide and accept the `camera2D` property within the settings object.
- `setSize` assumes `NumberInput.read` correctly handles the input event and returns a valid number or handles the failure state as expected by `Camera2DSettings`.
- `setBackground` assumes the input element passed to it is an `HTMLInputElement` containing a valid hex color string.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be explicitly triggered via `this.change` to update the view.

## Configuration
No configuration.
