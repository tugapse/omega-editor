# ControllerEdits (`src/editor/animator-controller/controller-edits.ts`)

This file provides static utility methods for creating new, pure copies of an `AnimatorControllerData` and applying specific modifications to its states, transitions, parameters, and conditions.

## Look here to
- How do I add a new state to an animator controller, ensuring it gets a unique name?
- Where can I find the logic to rename a state while updating all associated transitions and the default state?
- What is the procedure for removing a state and ensuring all incoming/outgoing transitions are cleaned up?
- How do I modify a state's clip, speed, or position without altering the original controller data?
- Which method should I use to set a specific state as the default entry point?
- How is a new animator parameter added, and what logic ensures its name is unique?
- How do I change the data type of an existing parameter and update its associated conditions?
- How is a transition added, especially regarding the default condition setup if parameters exist?

## Not here
- The definition of `AnimatorControllerData` or its constituent parts (states, transitions, parameters): these are defined in `omega-game-engine`.
- The logic for generating unique names: handled by the inspector utility ([editor/inspectors/animator-clips/clip-names.md](/editor/inspectors/animator-clips/clip-names.md)).
- The core engine logic for running the animator: this file only modifies the data structure.

## How it works
### Adding a State
1. Call `ControllerEdits.addState(c, clip, position)` on the input controller `c`.
2. A clone `next` of `c` is created.
3. A unique name is generated using `ClipNames.unique` based on the provided `clip` name.
4. The new state is pushed to `next.states`.
5. If `next.defaultState` is unset, it is set to the new state's name.
6. The modified controller `next` is returned.

### Renaming a State
1. Call `ControllerEdits.renameState(c, from, to)` on the input controller `c`.
2. The target name `to` is validated (must not be empty, equal to `from`, or `ANY_STATE`, or already exist). If invalid, `c` is returned unchanged.
3. A clone `next` of `c` is created.
4. All states matching `from` are renamed to `to`.
5. All transitions where `from` or `to` matches `from` are updated to use `to`.
6. If `next.defaultState` was `from`, it is updated to `to`.
7. The modified controller `next` is returned.

### Removing a State
1. Call `ControllerEdits.removeState(c, name)` on the input controller `c`.
2. A clone `next` of `c` is created.
3. States matching `name` are filtered out of `next.states`.
4. Transitions where `from` or `to` matches `name` are filtered out of `next.transitions`.
5. If `next.defaultState` matches `name`, it is set to the name of the first remaining state, or an empty string if no states remain.
6. The modified controller `next` is returned.

### Updating a State
1. Call `ControllerEdits.updateState(c, name, patch)` on the input controller `c`.
2. A clone `next` of `c` is created.
3. The state matching `name` is found in `next.states`.
4. The `patch` object is merged into the found state using `Object.assign` after deep cloning the patch.
5. The modified controller `next` is returned.

### Setting Default State
1. Call `ControllerEdits.setDefault(c, name)` on the input controller `c`.
2. It checks if a state with `name` exists in `c.states`. If not, `c` is returned.
3. A clone of `c` is created, and `defaultState` is explicitly set to `name`.
4. The modified controller is returned.

### Adding a Parameter
1. Call `ControllerEdits.addParameter(c, type, name)` on the input controller `c`.
2. A clone `next` of `c` is created.
3. A unique name is generated using `ClipNames.unique` based on the provided `name` or `type`.
4. A new parameter object is created, setting `default` based on `type` ('float' defaults to 0, others to false).
5. The new parameter is pushed to `next.parameters`.
6. The modified controller `next` is returned.

### Renaming a Parameter
1. Call `ControllerEdits.renameParameter(c, from, to)` on the input controller `c`.
2. The target name `to` is validated. If invalid, `c` is returned unchanged.
3. A clone `next` of `c` is created.
4. All parameters matching `from` are renamed to `to`.
5. All conditions within transitions that reference `from` are updated to reference `to`.
6. The modified controller `next` is returned.

### Removing a Parameter
1. Call `ControllerEdits.removeParameter(c, name)` on the input controller `c`.
2. A clone `next` of `c` is created.
3. Parameters matching `name` are filtered out of `next.parameters`.
4. All conditions within transitions referencing `name` are filtered out of `next.transitions`.
5. The modified controller `next` is returned.

### Changing Parameter Type
1. Call `ControllerEdits.setParameterType(c, name, type)` on the input controller `c`.
2. A clone `next` of `c` is created.
3. The parameter `p` is found. If not found or if `p.type` is already `type`, `c` is returned.
4. `p.type` is updated to the new `type`.
5. `p.default` is reset based on the new `type`.
6. For all transitions, any condition referencing this parameter is checked; if its mode is not in `AnimatorControllers.modesFor(type)`, it is set to the first mode of the new type.
7. The modified controller `next` is returned.

### Setting Parameter Default Value
1. Call `ControllerEdits.setParameterDefault(c, name, value)` on the input controller `c`.
2. A clone `next` of `c` is created.
3. The parameter `p` is found. If it exists and its type is not 'trigger', its `default` is set: if `type` is 'float', it uses `Number(value)` or 0; otherwise, it uses `Boolean(value)`.
4. The modified controller `next` is returned.

### Adding a Transition
1. Call `ControllerEdits.addTransition(c, from, to)` on the input controller `c`.
2. Validation checks ensure `from` is either `ANY_STATE` or an existing state, and `to` is an existing state. If validation fails, `c` is returned.
3. A clone `next` of `c` is created.
4. A new transition `t` is created using `AnimatorControllers.transition(from, to)`.
5. If parameters exist (`next.parameters[0]`), a condition is added to `t` based on the first parameter using `ControllerEdits.conditionFor`.
6. Otherwise, `t.exitTime` is set to 1.
7. The transition `t` is pushed to `next.transitions`.
8. The modified controller `next` is returned.

### Updating a Transition
1. Call `ControllerEdits.updateTransition(c, index, patch)` on the input controller `c`.
2. A clone `next` of `c` is created.
3. The transition at `index` is retrieved. If it doesn't exist, `c` is returned.
4. If `patch.duration` is provided, it is set to `Math.max(0, Number(patch.duration) || 0)`.
5. If `patch.exitTime` is provided, it is set to `null` if `null` is passed, or `Math.max(0, Number(patch.exitTime) || 0)`.
6. The modified controller `next` is returned.

### Removing a Transition
1. Call `ControllerEdits.removeTransition(c, index)` on the input controller `c`.
2. A clone `next` of `c` is created.
3. The transition at `index` is removed from `next.transitions` using `splice`.
4. The modified controller `next` is returned.

### Moving a Transition
1. Call `ControllerEdits.moveTransition(c, index, by)` on the input controller `c`.
2. The target index `to` is calculated (`index + by`).
3. Validation ensures both the original and target transitions exist. If not, `c` is returned.
4. A clone `next` of `c` is created.
5. The transitions at `index` and `to` are swapped in `next.transitions`.
6. The modified controller `next` is returned.

### Adding a Condition to a Transition
1. Call `ControllerEdits.addCondition(c, index)` on the input controller `c`.
2. It checks if parameters exist and if the transition at `index` exists. If not, `c` is returned.
3. A clone `next` of `c` is created.
4. A condition is generated using `ControllerEdits.conditionFor` based on the first parameter.
5. This condition is pushed to the transition's conditions array in `next.transitions[index]`.
6. The modified controller `next` is returned.

### Updating a Condition
1. Call `ControllerEdits.updateCondition(c, index, at, patch)` on the input controller `c`.
2. A clone `next` of `c` is created.
3. The condition `k` at `at` in the specified transition is found. If not found, `c` is returned.
4. `k` is updated with the provided `patch`.
5. If the parameter associated with `k` exists, its modes are checked against `AnimatorControllers.modesFor(p.type)`; if the mode is invalid, it is set to the first available mode.
6. The condition's `value` is set: if the parameter type is 'float', it uses `Number(k.value) || 0`; otherwise, it uses 0.
7. The modified controller `next` is returned.

### Removing a Condition
1. Call `ControllerEdits.removeCondition(c, index, at)` on the input controller `c`.
2. A clone `next` of `c` is created.
3. The condition at `at` in the specified transition is removed from `next.transitions[index].conditions`.
4. The modified controller `next` is returned.

### Creating a Default Condition
1. Call `ControllerEdits.conditionFor(parameter, type)` to generate a default condition object.
2. This function returns an `AnimatorCondition` object specifying the `parameter`, the first available `mode` for that `type`, and a default `value` (0.1 for 'float', 0 otherwise).

## Changing it
### Adding a new state
1. Call `ControllerEdits.addState` with the desired `clip` and `position`.
2. Ensure the `clip` name provided is unique relative to existing states, or rely on the internal logic to generate a unique name.
3. If you need to ensure the new state is the entry point, follow up with `ControllerEdits.setDefault`.

### Renaming a state
1. Call `ControllerEdits.renameState` specifying the `from` and `to` names.
2. Verify that the `to` name does not conflict with existing states or `ANY_STATE`.
3. If the state was the default, the default state will automatically update.

### Modifying a parameter's default value
1. Call `ControllerEdits.setParameterDefault` with the parameter `name` and the desired `value` (number or boolean).
2. Ensure the parameter type is not 'trigger', as this method skips modification for triggers.

### Updating a transition's blend time
1. Call `ControllerEdits.updateTransition` providing the transition `index` and a patch object containing `{ duration: value }`.
2. The duration is clamped to be non-negative (`Math.max(0, ...)`).

## Contracts & pitfalls
- State renaming (`renameState`) will fail silently (return original controller) if the target name is empty, identical to the source name, `ANY_STATE`, or already exists.
- Transition addition (`addTransition`) requires the target state (`to`) to already exist in the controller.
- When adding a transition, if parameters exist, the transition automatically gains a condition based on the *first* parameter (`next.parameters[0]`).
- When updating a condition (`updateCondition`), if the parameter type changes or is modified, the condition's `mode` might be automatically reset to the first mode of the parameter's current type.
- State removal (`removeState`) defaults the state to the first state in the list (`next.states[0]?.name ?? ''`), which might not be the desired fallback.

## Configuration
No configuration.
