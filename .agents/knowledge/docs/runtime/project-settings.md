# ProjectSettings (`src/runtime/project-settings.ts`)

This file defines the structure for project configuration, including dimension, rendering settings, and physics parameters, and provides logic for reading, defaulting, and applying these settings to the running engine state.

## Look here to
- determine the required `ProjectDimension` ('2d' or '3d') for a new project setup.
- find the logic to load `ProjectSettings` from raw saved data, handling missing or invalid fields.
- understand how the engine's global state (like sorting layers and physics dimension) is updated from `ProjectSettings`.
- see the default configuration used when no project settings are available.

## Not here
- The specific structure of `Camera2DSettings` or `Scene3DSettings` (see [./new-scene-settings.md](/src/runtime/new-scene-settings.md)).
- The implementation details of physics configuration (see [./physics-settings.md](/src/runtime/physics-settings.md)).
- The mechanism for reading raw data into a structured format (handled by `SettingValues.record`).

## How it works
### Creating Default Settings
1. Call `ProjectSettingsData.defaults(dimension)` to generate a baseline `ProjectSettings` object based on the provided `dimension`.
2. If `dimension` is '2d', `sortingLayers` is initialized to `['Background', SortingLayers.DEFAULT, 'Foreground']`; otherwise, it is `[SortingLayers.DEFAULT]`.
3. Default values for `pixelsPerUnit` (100), `pixelArt` (false), and nested settings are used.

### Loading Settings from Data
1. Call `ProjectSettingsData.read(data)` to parse raw input `data`.
2. `SettingValues.record(data)` converts raw data into a record `d`.
3. The `dimension` is inferred from `d['dimension']`.
4. A base set of defaults is established using `ProjectSettingsData.defaults(dimension)`.
5. `sortingLayers` are extracted from `d['sortingLayers']`, deduplicated, and `SortingLayers.DEFAULT` is ensured to be present at the front if missing.
6. `pixelsPerUnit` is parsed as a number, falling back to the default if invalid or non-finite.
7. Nested settings (`camera2D`, `scene3D`, `physics`) are read using their respective specialized readers.

### Applying Settings to Engine
1. Call `ProjectSettingsData.apply(settings)` to commit settings to the runtime.
2. `SortingLayers.set(settings.sortingLayers)` updates the global sorting layer state.
3. `ScenePhysics.dimension` is set to `settings.dimension`.
4. `ScenePhysics.options` is configured using `PhysicsSettingsData.worldOptions(settings.physics)`.

## Changing it
### Modifying the default sorting layers for 2D projects
1. Modify the `sortingLayers` array initialization within `ProjectSettingsData.defaults` when `dimension === '2d'`.
2. Ensure any dependent systems relying on the default layer order are updated to match the change.

### Changing the default pixels per unit
1. Update the hardcoded value `100` in `ProjectSettingsData.defaults` for `pixelsPerUnit`.
2. Verify that `ProjectSettingsData.read` correctly handles the new default if input data is missing.

## Contracts & pitfalls
- `ProjectSettingsData.forNewProject` returns `null` if the existing project already matches the target `dimension`, indicating no change is needed for the dimension field.
- The `sortingLayers` array must always contain `SortingLayers.DEFAULT` at the beginning when loaded or defaulted.
- `pixelsPerUnit` must be a positive, finite number; otherwise, the default value is used.
- `ProjectSettingsData.apply` relies on `SortingLayers.set` and `ScenePhysics.options` being correctly implemented to reflect the configuration.

## Configuration
No configuration.
