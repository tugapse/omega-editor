# StatePanel (`src/editor/animator-controller/state-panel/state-panel.ts`)

This component manages the UI panel displaying and allowing modification of the currently selected state within the Animator Controller.

## Look here to
- How do I rename the currently selected state?
- Where can I change the clip, speed, or looping behavior of the state?
- How do I add a new transition originating from this state?
- How do I remove the selected state entirely?
- How do I view all outgoing transitions from the current state?

## Not here
- The definition of `AnimatorState` or `ANY_STATE`: defined in `omega-game-engine`.
- The logic for renaming states: handled by `ControllerEdits.renameState` in `../controller-edits`.
- The core state management logic: handled by `ControllerSession` injected via `inject(ControllerSession)`.

## How it works
### Initialization and Data Derivation
1. The component initializes by injecting `ControllerSession` and deriving reactive properties: `state` reads the currently selected state from `this.session.selectedState()!`.
2. `outgoing` computes transitions where the transition's `from` matches the current state's name (`this.state()?.name`).
3. `targets` computes a list of all state names that are not the current state.
4. `clips` ensures the current state's clip is present in the list of available clips, adding it if it's missing from `this.session.clips()`.

### Modifying State Properties
1. To rename the state, `rename` reads the input value, calls `ControllerEdits.renameState`, and applies the resulting controller state via `this.session.apply`.
2. To update other properties (clip, speed, loop), `update` calls `ControllerEdits.updateState` with the state's name and the provided patch, applying the result via `this.session.apply`.
3. `setClip`, `setSpeed`, and `setLoop` are wrappers that call `this.update` with the specific property change derived from UI events.

### Managing Transitions
1. `addTransition` takes a target state name (`to`) and calls `ControllerEdits.addTransition`, optionally specifying a source state (`fromAny` defaults to using `this.state().name`). It then sets the selection to the newly created transition.
2. `openTransition` sets the selection to a specific transition index.
3. `remove` calls `ControllerEdits.removeState` to delete the state and clears the selection.

## Changing it
### Changing State Properties (Speed/Loop/Clip)
1. Modify the logic within `setSpeed` or `setLoop` if input validation needs to change (e.g., different default values).
2. Ensure the `update` method correctly calls `ControllerEdits.updateState` with the desired patch structure.
3. If the default value for speed needs changing, update the logic inside `setSpeed` (currently defaults to 1 if not finite).

### Modifying Transition Addition Logic
1. To change the default source state when adding a transition, modify the logic inside `addTransition` where `fromAny` is evaluated.
2. If the transition creation logic needs modification, update `ControllerEdits.addTransition` in `../controller-edits`.

## Contracts & pitfalls
- The component relies on `this.session.selectedState()!` always returning a non-null state when rendered.
- When renaming, if `ControllerEdits.renameState` returns the original controller, the input field value must be reset to the original name to prevent UI confusion.
- `setSpeed` defaults to 1 if the input value is not finite; this behavior is hardcoded.
- `addTransition` automatically sets the selection to the newly created transition; if this behavior must change, modify the final line of `addTransition`.

## Configuration
No configuration.
