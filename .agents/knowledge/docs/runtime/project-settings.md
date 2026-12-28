# Project Settings (`src/runtime/project-settings.ts`)

This component defines the core configuration schema for a game project, providing methods to initialize defaults, sanitize loaded data, and apply settings to the engine runtime.

## Look here to
- change the default `pixelsPerUnit` for new 2D projects
- update the default sorting layer order for new projects
- debug why custom project settings are being ignored or reset during project load
- add a new global project-wide configuration field
- modify how the engine reconciles project dimensions (2D vs 3D)

## Not here
- Validation and parsing of specific subsystem configs: handled by individual modules like [physics-settings](/src/runtime/physics-settings.ts) or [loading-settings](/src/runtime/loading-settings.ts).
- Low-level persistence logic: handled by [setting-values](/src/runtime/setting-values.ts).

## How it works

### Initializing project defaults
1. `defaults(dimension)` is called with a `ProjectDimension` ('2d' or '3d').
2. Returns a `ProjectSettings` object, populating fields using specific helper classes (e.g., `NewSceneSettings`, `PhysicsSettingsData`) to generate nested defaults.
3. Ensures 2D projects contain mandatory layers like 'Background' and 'Foreground', while 3D defaults to the engine-level `SortingLayers.DEFAULT`.

### Reading and sanitizing configuration
1. `read(data)` receives an unknown object from a JSON or storage source.
2. Uses `SettingValues` to sanitize and cast primitives (e.g., `pixelsPerUnit`, `pixelArt`).
3. Validates the `sortingLayers` array by filtering empty strings, removing duplicates, and ensuring `SortingLayers.DEFAULT` is always present.
4. Delegates complex sub-configs to corresponding `read` methods in sub-modules.

### Applying to runtime
1. `apply(settings)` maps the `ProjectSettings` object to the active engine state.
2. Calls `SortingLayers.set` to update the renderer state, updates `ScenePhysics` for physics engine configuration, and calls `GameInput.apply` to register input maps.

## Changing it
### Adding a new global project setting
1. Add the field to the `ProjectSettings` interface.
2. Update `defaults()` to define a safe initial value.
3. Update `read()` to extract the value from the input object, using `SettingValues` for type safety and providing a fallback if the key is missing or invalid.

### Changing the default 2D sorting layer structure
1. Modify the `sortingLayers` ternary logic inside the `defaults()` method.
2. Ensure that any manual layer configuration in `read()` still forces `SortingLayers.DEFAULT` to exist, as required by the renderer contract.

## Contracts & pitfalls
- `SortingLayers.DEFAULT` is strictly required to be in the `sortingLayers` array; the `read` method enforces this by unshifting it if missing.
- `pixelsPerUnit` must be a finite, positive number; `read` defaults to 100 if invalid input is provided.
- `apply()` is order-sensitive; it is expected to be called during game bootstrap before scene loading, as it reconfigures the physics and input systems globally.

## No configuration.
