# ChipToggleList (`editor/inspectors/controls/chip-toggle-list/chip-toggle-list.spec.ts`)

This file contains the unit tests for the `ChipToggleList` component, verifying its rendering based on input data and its output event emission upon user interaction.

## Look here to
- verify that `ChipToggleList` renders the correct number of buttons based on input items
- confirm that the `active` and `disabled` states of rendered chips match the input data
- test if clicking a chip correctly emits its index via the `toggleIndex` output event

## Not here
- The implementation details of the `ChipToggleList` component itself (see [editor/inspectors/controls/chip-toggle-list/chip-toggle-list.md](/editor/inspectors/controls/chip-toggle-list/chip-toggle-list.md)).

## How it works
### Setup and Initialization
1. `TestBed.configureTestingModule` sets up the testing environment, importing `ChipToggleList`.
2. `TestBed.createComponent` creates the component fixture.
3. The component instance is initialized by setting the `items` input property to a predefined array of objects containing `label`, `active`, and `disabled` properties.
4. `fixture.detectChanges()` triggers the initial rendering cycle.

### Rendering Verification
1. The test queries all `<button>` elements in the rendered output.
2. It asserts the total count of buttons matches the expected number (2 in the sample setup).
3. It checks the `classList` for the 'on' state and the `disabled` property for the first button.
4. It checks the 'on' state and `disabled` property for the second button.

### Interaction Verification
1. A spy is placed on `component.toggleIndex.emit` to monitor output events.
2. The second button element is programmatically clicked.
3. The spy is asserted to have been called with the index `1`.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on the structure of the input `items` array containing objects with `label`, `active`, and `disabled` properties.
- The test assumes that clicking a button triggers the `toggleIndex` output event with the zero-based index of the clicked button.

## Configuration
No configuration.
