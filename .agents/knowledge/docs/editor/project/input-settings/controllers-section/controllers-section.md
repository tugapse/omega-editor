# ControllersSection (`editor/project/input-settings/controllers-section/controllers-section.ts`)

This component manages the display and pairing logic for connected game controllers, specifically handling Joy-Con interactions.

## Look here to
- How to initiate the controller pairing process in `ControllersSection`?
- Where is the logic to check if direct Joy-Con pairing is possible (`canPair`)?
- How are controller grip names translated using the localization system?
- What happens if `Input.pairControllers()` fails during pairing?

## Not here
- The definition of available players: found in [runtime/input-settings.md](/runtime/input-settings.md).
- The structure of controller input names: found in [editor/project/input-settings/controllers-section/input-names.md](/editor/project/input-settings/controllers-section/input-names.md).
- The implementation details of the `ControllerMonitor`: found in [editor/project/input-settings/controller-monitor.md](/editor/project/input-settings/controller-monitor.md).

## How it works
### Initialization Flow
1. The `ControllersSection` constructor runs.
2. It checks `this.canPair` (which requires `Input.controllers.webHidSupported` and `Input.controllers.secureContext` to be true).
3. If `this.canPair` is true, it calls `Input.reconnectControllers()`, catching any errors during pre-initialization connection attempts.

### Pairing Flow
1. The `pair()` method is called.
2. `this.failed` signal is set to `false`.
3. It attempts to execute `await Input.pairControllers()`.
4. If successful, the method completes.
5. If an error occurs, `console.error` logs the failure, and `this.failed` is set to `true`.

## Changing it
### Modifying Controller Pairing Logic
1. Update the `pair()` method to use a different pairing API call from `Input`.
2. Ensure the error handling correctly updates `this.failed` based on the new API's error structure.
3. Verify that `Input.reconnectControllers()` is still called in the constructor if pairing is enabled.

## Contracts & pitfalls
- The component relies on `Input.controllers.webHidSupported` and `Input.controllers.secureContext` being accurate indicators for direct Joy-Con pairing capability.
- The constructor executes `Input.reconnectControllers()` immediately if pairing is possible, which might cause side effects if not intended.
- The `grip()` function assumes that the input `grip` string (or 'pro') can be safely replaced with underscores for localization keys.

## Configuration
No configuration.
