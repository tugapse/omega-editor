# GeneralSection (`src/editor/project/input-settings/general-section/general-section.ts`)

This component manages global input settings for a project, including which player controls the keyboard and the default Joy-Con mode and stick deadzone calibration.

## Look here to
- change the default Joy-Con mode for all players
- modify the deadzone setting for left or right sticks across all controllers
- change which player slot is assigned to the keyboard input
- understand how the deadzone value is calculated and stored
- see how the component interacts with the `InputSettingsState`

## Not here
- The definition of the available player slots: found in [runtime/input-settings.ts](/runtime/input-settings.md).
- The logic for range input visualization: handled by the `RangeFillDirective` ([editor/shared/directives/range-fill.directive.ts](/editor/shared/directives/range-fill.directive.md)).
- The translation keys used for labels: managed by `scoped` from [i18n/i18n.ts](/i18n/i18n.md).

## How it works
### Initializing State and Values
1. The component injects `InputSettingsState` to access and modify the current configuration (`this.state.config`).
2. It initializes `protected readonly players` based on `INPUT_PLAYERS` from [runtime/input-settings.ts](/runtime/input-settings.md).
3. It defines `protected readonly modes` as an array containing 'horizontal', 'vertical', and 'dual'.
4. It computes `protected readonly deadzone` based on the `leftStick.deadzone` within the current calibration profile, defaulting to 0.12 if not present.

### Setting Keyboard Player
1. `setKeyboardPlayer(value)` is called with a string value.
2. It updates the state by merging the current configuration with `{ keyboardSlot: Number(value) }` using `this.state.set`.

### Setting Joy-Con Mode
1. `setMode(mode)` is called with a `DefaultJoyConMode`.
2. It updates the state by merging the current configuration with `{ defaultJoyConMode: mode }` using `this.state.set`.
3. It iterates from player 0 up to `Input.controllers.slotCount - 1` and calls `Input.setSlotGripMode(player, ...)` to update the engine state based on the selected mode.

### Setting Deadzone
1. `setDeadzone(event)` is called when an input event occurs on an HTML input element.
2. It parses the input value as a number and converts it to a decimal deadzone (e.g., 12 becomes 0.12).
3. It retrieves the current calibration, falling back to `createDefaultCalibrationConfig()` if `this.config().calibration` is null.
4. It updates the state by deeply merging the calibration object, specifically updating the `deadzone` for both `leftStick` and `rightStick` within the `defaultProfile`.

## Changing it
### Adjusting the default deadzone calculation
1. Modify the logic within `protected readonly deadzone` computed property to use a different default value or calculation logic.
2. Ensure the input element used in `setDeadzone` correctly reflects the desired unit (percentage vs. decimal).

### Changing the default Joy-Con modes available
1. Modify the `protected readonly modes` array in the class definition to include or exclude `DefaultJoyConMode` values.
2. Update the template (`./general-section.html`) to reflect the new options.

## Contracts & pitfalls
- The `setMode` function relies on `Input.controllers.slotCount` being accurate to determine the loop boundary for updating grip modes.
- `setDeadzone` assumes the input event target is an `HTMLInputElement` and that its value can be parsed as a percentage (`valueAsNumber / 100`).
- The state update in `setDeadzone` requires deep merging of the calibration object; failure to copy nested objects (`{ ...p, leftStick: { ...p.leftStick, deadzone } }`) could lead to shared mutable state issues.

## Configuration
No configuration.
