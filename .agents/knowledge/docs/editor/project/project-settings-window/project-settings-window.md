# ProjectSettingsWindow (`editor/project/project-settings-window/project-settings-window.ts`)

This component renders the main window for configuring project settings, allowing users to select the project dimension (2D or 3D) and configure specific settings sections based on that choice.

## Look here to
- change the available sections displayed in the project settings window
- modify how the project dimension is updated when a user selects a new type
- update the localization keys used within the project settings window
- adjust the change detection strategy for the settings window component

## Not here
- the definition of `ProjectDimension`: found in [runtime/project-settings.md](/runtime/project-settings.md).
- the implementation of the `ProjectSettingsService`: found in the service file referenced by `ProjectSettingsService`.
- the structure of the individual settings sections (e.g., camera 2D): found in components like [./camera-2d-section/camera-2d-section.md](/editor/project/project-settings-window/camera-2d-section/camera-2d-section.md).

## How it works
### Rendering the Settings Window
1. The `ProjectSettingsWindow` component initializes, injecting the `ProjectSettingsService`.
2. It renders its template, which incorporates several sub-components (`ProjectCamera2DSection`, `ProjectNewScene3DSection`, etc.).
3. When a user interacts with the component to change the dimension, the `setDimension` method is called.
4. `setDimension` calls `this.project.change({ dimension })` on the injected service to update the project state.

## Changing it
### Adding a new setting section
1. Import the new section component into `ProjectSettingsWindow`.
2. Add the new section component to the `imports` array in the `@Component` decorator.
3. Update the template (`./project-settings-window.html`) to render the new section conditionally based on the project dimension.

## Contracts & pitfalls
- The component relies on `ProjectSettingsService` to manage the authoritative state of the project, specifically the `dimension`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be propagated via input bindings or service calls to trigger updates.
- The `setDimension` method must correctly pass a valid `ProjectDimension` enum value to `this.project.change()`.

## Configuration
No configuration.
