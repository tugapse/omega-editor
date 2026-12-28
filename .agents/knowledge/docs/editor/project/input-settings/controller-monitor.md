# ControllerMonitor (`src/editor/project/input-settings/controller-monitor.ts`)

This class continuously monitors connected game controllers, updating a reactive signal with the current state (button presses, stick positions) of all active controllers on every frame.

## Look here to
- How to check if any controller is currently performing a specific `InputActionDefinition`
- Where the real-time state of connected controllers is stored and updated
- How to ensure the monitoring loop runs outside of Angular's change detection cycle
- How to stop the continuous frame reading loop when the component is destroyed

## Not here
- The definition of controller button mappings: defined in `src/runtime/input-settings.ts` ([runtime/input-settings.md]).
- The specific logic for evaluating button or axis bindings: handled by functions imported from `omega-game-engine`.

## How it works
### Initialization and Frame Loop
1. The `ControllerMonitor` constructor initiates a recursive `read` function call, scheduled using `requestAnimationFrame`.
2. This loop runs outside Angular's zone via `inject(NgZone).runOutsideAngular(read)`.
3. The `DestroyRef` hook ensures `cancelAnimationFrame(this.frame)` is called upon destruction.
4. The `read` method executes:
    a. `Input.controllers.update()` is called to refresh input data.
    b. It iterates through `Input.controllers.slotCount` to check each player.
    c. If a controller state (`state`) is connected, a `ControllerView` is constructed, capturing pressed buttons (filtered using `CONTROLLER_BUTTONS`), stick positions (rounded), and grip/transport info.
    d. The resulting array of `views` is stringified and compared to `this.last`. If different, `this.last` is updated, and `this.controllers.set(views)` updates the public signal.

### Checking for Action State
1. The `does(action: InputActionDefinition)` method is called to check if any controller is performing the action.
2. It iterates over `this.controllers()`.
3. Based on `action.type` ('button', 'axis', or vector2), it calls the appropriate evaluation function (`evaluateButtonBindings`, `evaluateAxisBindings`, or `evaluateVector2Bindings`) using the controller state obtained via `Input.getController(player)`.
4. The action is considered true if the evaluation returns true for any player.

## Changing it
### Modifying the Frame Rate or Update Logic
1. Change the logic inside the `read()` method to alter how `ControllerView` data is constructed (e.g., changing the rounding precision).
2. If the update frequency needs to change, modify the scheduling mechanism within the constructor (though the current implementation relies on `requestAnimationFrame`).

### Changing the Action Evaluation Thresholds
1. Modify the hardcoded threshold values (e.g., `0.1`) within the `does()` method for axis and vector checks.

## Contracts & pitfalls
- The `read()` method relies on `Input.controllers.slotCount` and `Input.getController(player)` being accurate representations of connected hardware at the time of execution.
- The state is only updated if the JSON string representation of the `ControllerView[]` changes, meaning minor internal state changes that don't affect the string output will not trigger a signal update.
- The `does()` method assumes that `evaluateButtonBindings`, `evaluateAxisBindings`, and `evaluateVector2Bindings` correctly handle the `NOBODY` constant (`-1`) when no specific player is targeted by the binding.

## Configuration
No configuration.
