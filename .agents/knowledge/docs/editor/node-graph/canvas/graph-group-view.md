# GraphGroupView (`src/editor/node-graph/canvas/graph-group-view.ts`)

This component renders the visual frame and title bar for a group of nodes on the canvas, handling drag initiation and renaming functionality when in edit mode.

## Look here to
- How to initiate a drag operation on the group frame when the mouse is pressed?
- Where is the logic to automatically focus and select the rename input field when the component initializes?
- How to emit the final renamed string or cancel renaming via the `renamed` output?
- What controls the visual state (e.g., selection) of the group frame?

## Not here
- The definition or structure of the group data itself: defined in `GraphGroup` from `../model/graph-types`.
- The geometry calculations for positioning and sizing: handled by `Box` and `GROUP_HEADER` from `./geometry`.
- Internationalization strings: sourced from `tr` in `../node-graph.i18n`.

## How it works
### Initialization and Focus
1. The component initializes, and `ngAfterViewChecked` runs.
2. It checks if the input element (`field`) exists and if the component is not currently focused.
3. If both conditions are true, it sets `focused` to true, calls `field.focus()`, and calls `field.select()` to prepare for renaming.

### Drag Initiation
1. When a pointer event occurs, `press` is called.
2. It checks if the event button is the left button (button 0) and if the component is not in `editing` mode.
3. If valid, it stops propagation and emits the event via the `grab` output.

### Renaming Flow
1. If the component is in `editing` mode, the input field is automatically focused upon view check.
2. When the user presses 'Enter' in the input field, `onKey` emits the current input value via `renamed`.
3. When the user presses 'Escape', `onKey` emits `null` via `renamed`.
4. When the input field loses focus (`onBlur`), if the component is still in `editing` mode, the current value is emitted via `renamed`.

## Changing it
### Modifying Drag Behavior
1. Change the condition in `press` to alter which mouse buttons trigger the `grab` event.
2. If changing the drag behavior, ensure the consuming component handles the `grab` output correctly.

### Altering Rename Triggers
1. Modify `onKey` to change the key that triggers renaming (e.g., change 'Enter' to 'Tab').
2. If changing the trigger, ensure the consuming component is aware of the new expected input from `renamed`.

## Contracts & pitfalls
- The component relies on `editing()` being true to allow renaming interactions; otherwise, pointer events are ignored for renaming.
- The automatic focus logic in `ngAfterViewChecked` assumes the HTML element (`field`) will eventually be available; if it is not, `focused` remains false.
- The `grab` output expects a `PointerEvent` object containing necessary coordinate data for the parent system to interpret the drag.

## Configuration
No configuration.
