# ParametersPanel (`src/editor/animator-controller/parameters-panel/parameters-panel.ts`)

This component manages and displays the parameters associated with a controller within the editor interface, allowing users to add, modify, and test parameter values live.

## Look here to
- How do I add a new parameter type (float, bool, trigger) to the controller?
- Where is the logic for updating a parameter's name or default value?
- How can I read the current, live value of a controller parameter during simulation?
- Which methods handle setting a parameter's value in real-time during a run?

## Not here
- The definition of `AnimatorParameter` or `AnimatorParameterType`: defined in `omega-game-engine`.
- The implementation of controller edits: handled by `ControllerEdits` in `../controller-edits`.
- The session management logic: provided by `ControllerSession` in `../controller-session`.

## How it works
### Adding a Parameter
1. Call `add(type: string)` to initiate adding a parameter.
2. `this.session.apply(ControllerEdits.addParameter(this.session.controller(), type as AnimatorParameterType))` is executed to register the new parameter via the session.

### Renaming a Parameter
1. Call `rename(p: AnimatorParameter, event: Event)` when a rename event occurs.
2. `ControllerEdits.renameParameter` is called to calculate the potential new controller state.
3. If the new name is different from the old name, `this.session.apply(next)` updates the controller state.

### Setting Parameter Type
1. Call `setType(p: AnimatorParameter, event: Event)` when a type change event occurs.
2. `ControllerEdits.setParameterType` is called, and the resulting state is applied via `this.session.apply()`.

### Setting Default Value
1. Call `setDefault(p: AnimatorParameter, event: Event)` when a default value change event occurs.
2. The input value is determined based on `p.type` (checked for 'bool', otherwise uses `input.valueAsNumber`).
3. `ControllerEdits.setParameterDefault` is called, and the resulting state is applied via `this.session.apply()`.

### Removing a Parameter
1. Call `remove(p: AnimatorParameter)` to initiate removal.
2. `ControllerEdits.removeParameter` is called, and the resulting state is applied via `this.session.apply()`.

### Setting Live Value
1. Call `setLive(p: AnimatorParameter, event: Event)` when a live value change event occurs.
2. The input value is determined based on `p.type` (uses `input.valueAsNumber` for 'float', or `input.checked` for others).
3. `this.session.setLive(p.name, ...)` updates the live state.

### Firing a Parameter
1. Call `fire(p: AnimatorParameter)` to trigger a parameter.
2. `this.session.setLive(p.name, true)` sets the live value to true.

## Changing it
### Changing the available parameter types
1. Modify the `protected readonly types` array in `ParametersPanel`.
2. Ensure any UI components referencing this list are updated to reflect the change.

### Modifying how live values are read
1. Change the logic within `protected liveValue(p: AnimatorParameter)` to alter how `this.session.live()?.values[p.name]` is accessed or interpreted.

## Contracts & pitfalls
- The component relies on `ChangeDetectionStrategy.OnPush`, meaning state changes must be explicitly triggered via `this.session.apply()` or `this.session.setLive()` to update the view.
- `rename` logic relies on `ControllerEdits.renameParameter` returning the *same* controller instance if the name change is invalid; this check must be respected.
- `setDefault` logic assumes that if `p.type` is 'bool', the input element has a `checked` property, and otherwise, it expects `input.valueAsNumber`.

## Configuration
No configuration.
