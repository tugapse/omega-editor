# ControllerGraph (`editor/animator-controller/controller-graph/controller-graph.ts`)

This component renders the visual graph representation of a controller, displaying states as boxes and transitions as arrows, and handles all user interaction for editing the graph structure.

## Look here to
- How to implement panning or zooming of the graph view?
- Where is the logic for creating a new transition between two states?
- How to programmatically move or delete a state or transition?
- How to determine the correct coordinates for placing a new state in the center of the view?

## Not here
- The definition of a controller state or transition: managed by `ControllerSession`.
- The geometry calculations for drawing boxes and arrows: handled by `GraphGeometry`.
- The internationalization strings: accessed via `scoped('editor.animator_controller.controller_graph')` from `i18n/i18n.md`.

## How it works
### Panning the Graph View
1. User clicks on the background (`onBackgroundDown`), setting `drag` to `pan`.
2. `onMove` updates `this.pan` based on the difference between current and start client coordinates.
3. `onUp` clears the drag state.

### Moving a State
1. User clicks a state box (`onBoxDown`), setting `drag` to `move` and capturing the initial offset (`dx`, `dy`).
2. `onMove` updates `this.moving` signal, calculating the new position based on pointer movement, rounding to the nearest 10.
3. `onUp` checks if the state moved (`d.moved`) and, if so, calls `this.session.apply` with `ControllerEdits.updateState` to persist the change.

### Creating a Transition
1. User clicks a state handle (`onHandleDown`), setting `drag` to `link` and setting `this.linking`.
2. `onMove` updates `this.linking` as the pointer moves away from the handle.
3. User releases the mouse (`onUp`).
4. `onUp` checks if a target box is found under the pointer (`GraphGeometry.boxAt`).
5. If a valid, different target exists, `ControllerEdits.addTransition` is called, and the resulting transition is selected in the session.

### Deleting Elements via Keyboard
1. User presses 'Delete' or 'Backspace' (`onKey`).
2. The component checks the current selection (`this.session.selection()`).
3. If the selection is a state, `ControllerEdits.removeState` is applied.
4. If the selection is a transition, `ControllerEdits.removeTransition` is applied.
5. Selection is cleared.

## Changing it
### Adjusting State Movement Snapping
1. Modify the rounding logic within `onMove` when `d.kind === 'move'`.
2. Ensure the `dx` and `dy` offsets are correctly calculated in `onBoxDown` to maintain correct relative movement.

### Changing Transition Creation Logic
1. Modify the target validation inside `onUp` when `d.kind === 'link'`.
2. Adjust the call to `GraphGeometry.boxAt` if the spatial query needs refinement.
3. Update the selection logic in `onUp` if the newly created transition should not be automatically selected.

### Implementing Custom Graph Geometry Calculations
1. Update the logic within `GraphGeometry.boxes` or `GraphGeometry.arrows` (external dependency).
2. Ensure that when modifying geometry, the component's computed signals (`boxes`, `arrows`) correctly reflect the changes based on `this.session.controller()`.

## Contracts & pitfalls
- The component relies on `ControllerSession` to hold the single source of truth for the controller structure.
- State positions are snapped to increments of 10 in `onMove` when moving a state.
- The `ANY_STATE` symbol acts as a special placeholder; clicking it in `onBoxDown` explicitly clears selection.
- Transition creation requires the target box to not be `ANY_STATE` and not the source state.
- Keyboard deletion only works if the selection is explicitly set to a state or transition.

## Configuration
No configuration.
