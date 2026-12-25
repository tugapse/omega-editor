# GraphGroupView (`src/editor/shader-graph/canvas/graph-group-view.ts`)

This component renders the visual frame for a `GraphGroup` on the canvas, handling drag interactions via the title bar and managing renaming via double-click.

## Look here to
- How to make the group frame respond to pointer events for dragging?
- Where is the logic to initiate renaming a group title?
- How is the group's position and size bound to the canvas layout?
- What triggers the focus and selection of the rename input field?

## Not here
- The definition of `GraphGroup`: found in [../model/graph-types.md](/src/editor/shader-graph/model/graph-types.md).
- The layout definitions for the group's visual elements: found in [./node-layout.md](/src/editor/shader-graph/canvas/node-layout.md).
- The internationalization strings used for the header: found in [../shader-graph.i18n.ts](/src/editor/shader-graph/shader-graph.i18n.ts).

## How it works
### Rendering the Group Frame
1. The component receives `group` and `box` inputs to define the group's data and layout dimensions.
2. It uses host bindings to apply `left`, `top`, `width`, and `height` styles based on the `box` input.
3. It uses `ngAfterViewChecked` to check if the rename input field (`field`) exists; if not focused, it focuses and selects the field to prepare for editing.

### Handling Group Dragging
1. The `press` method checks if the event button is the primary button (button 0) and if the component is currently in `editing` mode.
2. If conditions are met, it stops propagation and emits the `grab` event.

### Handling Group Renaming
1. If `editing` is true, the component listens for keyboard events via `onKey`.
2. Pressing 'Enter' emits the `renamed` output with the current input value.
3. Pressing 'Escape' emits the `renamed` output with `null`.
4. The `onBlur` method emits the `renamed` output with the input value if the component is currently in `editing` mode.

## Changing it
### Modifying Drag Interaction
1. Update the `press` method logic to change the condition for emitting `grab` (e.g., changing button check or adding a check for a specific area of the frame).
2. Ensure the consuming component correctly handles the `grab` output event.

### Changing Rename Behavior
1. Modify `onKey` to change the key that triggers saving (e.g., changing 'Enter' to 'Tab').
2. Update the logic in `onBlur` if saving should occur on a different event.

## Contracts & pitfalls
- The component relies on the `box` input providing valid `x`, `y`, `width`, and `height` values for correct positioning.
- The `ngAfterViewChecked` logic assumes that if `field` is null, the component should reset its `focused` state.
- The `press` method explicitly blocks interaction if `editing()` is true, meaning drag events are suppressed during renaming.

## Configuration
No configuration.
