# InputSettingsData (`src/runtime/input-settings.ts`)

This file defines constants and the `InputSettingsData` class responsible for managing, validating, and providing default configurations for input mappings within the engine.

## Look here to
- Determine the valid set of controller buttons and axes recognized by the engine.
- Find the default structure for `InputMapConfig` when no settings are provided.
- Understand how saved input data is parsed and validated against engine capabilities.
- Check the constraints on `keyboardSlot` when reading saved input data.

## Not here
- The specific definition of `InputActionDefinition` or `InputMapConfig` structures (these are imported from `omega-game-engine`).
- The logic for creating default calibration settings ([omega-game-engine]).

## How it works
### Reading saved input data
1. Call `InputSettingsData.read(data)` to process external input data.
2. If `data` is invalid, return `InputSettingsData.defaults()`.
3. Otherwise, call `parseInputMapConfig(data as Record<string, unknown>)` to get the base configuration.
4. Clamp `config.keyboardSlot` to be less than `INPUT_PLAYERS`.
5. Ensure `config.calibration` is set to defaults if missing.
6. Iterate over all maps in `config.maps`, and for each action, filter its bindings using `InputSettingsData.fits(action.type, b)` to ensure only engine-readable bindings remain.
7. Return the modified `config`.

### Checking binding validity
1. Call `InputSettingsData.fits(type, binding)` to check if a specific `InputBinding` is valid for an `InputActionType`.
2. Check if the binding's `slot` is within the valid range $[0, \text{INPUT\_PLAYERS} - 1]$.
3. Use a `switch` statement on the combination of `type` and `b['device']` to determine validity based on specific criteria (e.g., checking for 'key' presence for 'button keyboard', or checking specific axis names for 'axis controller').

## Changing it
### Modifying recognized controller inputs
1. Update the `CONTROLLER_BUTTONS` or `CONTROLLER_AXES` arrays in `src/runtime/input-settings.ts`.
2. If changing these constants, verify that `InputSettingsData.fits` correctly handles the new inputs in its switch cases.

### Changing how input data is validated upon loading
1. Modify the logic within `InputSettingsData.read` to alter how `config.keyboardSlot` is clamped or how bindings are filtered.
2. Ensure that any changes to the filtering logic in `InputSettingsData.fits` are consistent with the expected structure of `InputMapConfig`.

## Contracts & pitfalls
- The `read` method assumes that if `data` is an object, it can be safely cast to `Record<string, unknown>` before being passed to `parseInputMapConfig`.
- The `fits` method relies on specific string keys existing on the binding object (`b`) to determine validity for different device types (e.g., checking for 'key' for keyboard actions).
- `keyboardSlot` must be an integer between 0 and 3 inclusive, as enforced by the clamping logic in `read`.

## Configuration
No configuration.
