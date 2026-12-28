# ProjectSettings (`src/runtime/project-settings.ts`)

This file defines the structure for all project-wide configuration settings, including dimension, rendering properties, physics parameters, and input mappings, and provides logic to read and apply these settings to the running engine state.

## Look here to
- How do I get the default `ProjectSettings` for a new project based on its dimension?
- Where is the logic to merge saved settings with defaults when reading from disk?
- How do I update the engine's state (like sorting layers or physics) based on loaded `ProjectSettings`?
- What is the difference between `ProjectSettingsData.defaults()` and `ProjectSettingsData.forNewProject()`?

## Not here
- Specific definitions for `Camera2DSettings` or `Scene3DSettings` are located in their respective files ([./new-scene-settings.md](/src/runtime/new-scene-settings.md)).
- The actual input mapping structure is defined by `InputMapConfig` from `omega-game-engine`.
- Physics engine configuration details are handled by `PhysicsSettingsData` ([./physics-settings.md](/src/runtime/physics-settings.md)).

## How it works
### Creating Default Settings
1. Call `ProjectSettingsData.defaults(dimension)` to generate a baseline `ProjectSettings` object, using '3d' as the default dimension if none is provided.

### Reading Settings from Data
1. Call `ProjectSettingsData.read(data)` to parse raw input data.
2. `SettingValues.record(data)` is used to convert raw data into a structured map `d`.
3. The dimension is determined from `d['dimension']`, defaulting to '3d'.
4. Base settings are initialized using `ProjectSettingsData.defaults(dimension)`.
5. `sortingLayers` are processed: they are filtered, trimmed, and duplicates are removed using `new Set()`. `SortingLayers.DEFAULT` is ensured to be present at the start if missing.
6. `pixelsPerUnit` is parsed as a number, falling back to the default if invalid or non-finite.
7. Specific sub-settings (`camera2D`, `scene3D`, `physics`, `input`) are read using their respective `read` methods (`NewSceneSettings.readCamera2D`, `PhysicsSettingsData.read`, etc.).

### Applying Settings to Engine
1. Call `ProjectSettingsData.apply(settings)` to push the configuration into the live engine state.
2. `SortingLayers.set(settings.sortingLayers)` updates the global sorting layer configuration.
3. `ScenePhysics.dimension` is set to `settings.dimension`.
4. `ScenePhysics.options` is populated by calling `PhysicsSettingsData.worldOptions(settings.physics)`.
5. `GameInput.apply(settings.input)` configures the input system.

## Changing it
### Modifying default sorting layers for a new 2D project
1. Modify the array returned by `dimension === '2d' ? ['Background', SortingLayers.DEFAULT, 'Foreground'] : [SortingLayers.DEFAULT]` within `ProjectSettingsData.defaults()`.
2. If the change affects how the engine uses these layers, ensure `SortingLayers.set()` in `ProjectSettingsData.apply()` is compatible with the new structure.

### Changing the default `pixelsPerUnit`
1. Update the value `100` in `ProjectSettingsData.defaults()` for `pixelsPerUnit`.
2. If the change requires validation beyond `ppu > 0 && Number.isFinite(ppu)`, update the logic in `ProjectSettingsData.read()`.

## Contracts & pitfalls
- `ProjectSettingsData.read()` assumes that if `d['dimension']` is not explicitly '2d', it should be treated as '3d'.
- The `sortingLayers` array must always contain `SortingLayers.DEFAULT` at the beginning when read or defaulted.
- `ProjectSettingsData.apply()` relies on `ScenePhysics.dimension` being correctly set before `ScenePhysics.options` is calculated via `PhysicsSettingsData.worldOptions()`.
- `ProjectSettingsData.forNewProject()` returns `null` if the existing project already matches the target `dimension`, indicating no change is needed.

## Configuration
No configuration.
