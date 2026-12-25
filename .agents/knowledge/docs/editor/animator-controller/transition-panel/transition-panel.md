# TransitionPanel (`src/editor/animator-controller/transition-panel/transition-panel.ts`)

This component manages the UI for viewing and editing the properties of a selected transition within the animator controller context.

## Look here to
- How do I change the duration or exit time of the currently selected transition?
- Where is the logic to add, update, or remove an `AnimatorCondition` for a transition?
- How can I programmatically select a different transition or move the selected transition up or down?
- What determines which transitions are shown as siblings for the selected transition?

## Not here
- The definition of `AnimatorCondition` or `AnimatorControllers` modes: defined in `omega-game-engine`.
- The core logic for applying edits to the controller state: handled by `ControllerEdits` and `ControllerSession`.
- The structure of the controller itself: managed by `ControllerSession` and `ControllerEdits`.

## How it works
### Initializing and Displaying Transitions
1. The component initializes by injecting `ControllerSession` and setting up internationalization via `scoped`.
2. `protected selected` computes the currently selected transition from `this.session.selectedTransition()`.
3. `protected siblings` computes all transitions sharing the same `from` and `to` states as the selected transition, based on `this.session.controller().transitions`.

### Editing Transition Properties
1. To set duration (`setDuration`), the input value is parsed, and `ControllerEdits.updateTransition` is called via `this.session.apply`.
2. To toggle exit time (`toggleExit`), the checkbox state is read, and `ControllerEdits.updateTransition` is called via `this.session.apply`.
3. To set exit time (`setExit`), the input value is parsed, and `ControllerEdits.updateTransition` is called via `this.session.apply`.

### Managing Conditions
1. To add a condition (`addCondition`), `ControllerEdits.addCondition` is called via `this.session.apply`.
2. To update a specific condition (`updateCondition`), `ControllerEdits.updateCondition` is called via `this.session.apply`.
3. Specific setters (`setParameter`, `setMode`, `setValue`) call `updateCondition` with the appropriate patch object.
4. To remove a condition (`removeCondition`), `ControllerEdits.removeCondition` is called via `this.session.apply`.

### Selection and Ordering
1. To select a transition (`select`), `this.session.selection.set` is used to set the kind to 'transition' and the index.
2. To move a transition (`move`), `ControllerEdits.moveTransition` calculates the new controller state, which is then applied via `this.session.apply`, followed by updating the selection index.
3. To remove a transition (`remove`), `ControllerEdits.removeTransition` is called via `this.session.apply`, and the selection is cleared.

## Changing it
### Modifying Transition Duration Logic
1. Locate `protected setDuration`.
2. Adjust the parsing logic for `event.target as HTMLInputElement).valueAsNumber` if different input validation is required.
3. Ensure the resulting value passed to `ControllerEdits.updateTransition` aligns with the expected numeric type for duration in the controller state.

### Changing how Siblings are Determined
1. Modify the logic within `protected siblings`.
2. Change the filtering criteria (`s.x.from === t.from && s.x.to === t.to`) if the definition of "sibling" needs to include other state properties.
3. Verify that `this.session.controller().transitions` contains all necessary transition data.

## Contracts & pitfalls
- The component relies on `this.session.selectedTransition()` returning a non-null value when methods like `setDuration` are called, otherwise, it will crash when accessing `this.selected().index`.
- `ControllerEdits.updateTransition` expects the index provided by `this.selected().index` to be valid within `this.session.controller().transitions`.
- Input parsing in setters (`setDuration`, `setExit`, `setValue`) assumes that if `Number.isFinite(v)` is false, the default fallback (0 or 1) is acceptable.
- The `move` function relies on `ControllerEdits.moveTransition` returning a different controller state if a move actually occurs; otherwise, it assumes the selection index remains correct.

## Configuration
No configuration.
