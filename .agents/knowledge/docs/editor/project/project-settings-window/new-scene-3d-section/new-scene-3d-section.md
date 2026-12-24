# ProjectNewScene3DSection (`editor/project/project-settings-window/new-scene-3d-section/new-scene-3d-section.ts`)

This component manages the UI section within Project Settings that defines the default starting configuration for new 3D scenes.

## Look here to
- modify the default 3D scene settings for new projects
- change how toggles affect the `scene3D` settings in `ProjectSettingsService`
- adjust the default limits or options available for 3D scene properties
- update the labels displayed for sky, sun, ambientLight, or camera toggles

## Not here
- the definition of `Scene3DSettings` or `SCENE_3D_LIMITS` ([runtime/new-scene-settings.md]).
- the implementation of the `ProjectSettingsService` ([editor/project/project-settings-window/project-settings.service.md] - assumed).
- internationalization strings ([i18n/i18n.md]).

## How it works
### Initializing Settings View
1. The component initializes by injecting `ProjectSettingsService` and accessing `SCENE_3D_LIMITS`.
2. It retrieves the current scene configuration via `this.project.settings().scene3D`.
3. The UI renders based on the defined `parts` array and the current state of `this.scene`.

### Handling Toggle Changes
1. A user interacts with a toggle, calling `toggle(key, event)`.
2. `toggle` calls `this.change` with the updated boolean value for the specified key.
3. `this.change` updates the `scene3D` property within the `ProjectSettingsService` using `this.project.change`.

### Handling Number Input Changes
1. A user interacts with a number input, calling `setNumber(key, event)`.
2. `setNumber` uses `NumberInput.read` to parse the input against `SCENE_3D_LIMITS[key]`.
3. `setNumber` calls `this.change` with the parsed number for the specified key.

## Changing it
### Modifying a default 3D scene property
1. Update the relevant property in `Scene3DSettings` defined in [runtime/new-scene-settings.md].
2. If the change affects UI constraints, update `SCENE_3D_LIMITS` in [runtime/new-scene-settings.md].
3. Update the `parts` array in this component if a new toggle needs to be exposed.
4. Ensure the corresponding HTML template (`./new-scene-3d-section.html`) reflects the new property.

## Contracts & pitfalls
- The component relies on `ProjectSettingsService` to correctly manage and persist the `scene3D` object.
- Input values for number fields must conform to the limits defined in `SCENE_3D_LIMITS` as read by `NumberInput.read`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be explicitly triggered via `this.change`.

## Configuration
No configuration.
