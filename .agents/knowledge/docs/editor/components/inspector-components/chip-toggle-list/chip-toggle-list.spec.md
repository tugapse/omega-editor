# ChipToggleList (`editor/components/inspector-components/chip-toggle-list/chip-toggle-list.spec.ts`)

This file contains unit tests for the `ChipToggleList` component, verifying its rendering of chip buttons based on input items and its emission of click events.

## Look here to
- Verify the rendering logic for `ChipToggleList` when provided with specific item configurations.
- Test if the component correctly emits the index when a chip button is clicked.
- Check the visual states (active/disabled) of the rendered chip buttons.

## Not here
- The implementation details of `ChipToggleList` itself (see `ChipToggleList`).
- How the component interacts with external state management or services.

## How it works
### Test Setup
1. `TestBed.configureTestingModule` is called to set up the testing module, importing `ChipToggleList`.
2. `fixture` and `component` instances are created.
3. The component input `items` is set to an array containing two objects: one active/disabled, and one inactive/enabled.
4. `fixture.detectChanges()` triggers the initial rendering cycle.

### Rendering Test
1. The test queries all `<button>` elements in the rendered output.
2. It asserts that exactly two buttons are present.
3. It asserts the first button has the 'on' class and is disabled.
4. It asserts the second button does not have the 'on' class and is not disabled.

### Click Emission Test
1. A spy is placed on `component.toggleIndex.emit`.
2. The second button element is programmatically clicked.
3. It asserts that the spy was called with the index `1`.

## Changing it
### Modifying Input Data for Testing
1. Change the array passed to `fixture.componentRef.setInput('items', ...)` in the `beforeEach` block.
2. Update the assertions in the respective `it` block to match the new expected rendering behavior.

## Contracts & pitfalls
- The tests assume that the `ChipToggleList` component correctly binds the `active` and `disabled` properties from the input `items` array to the corresponding HTML button attributes/classes.
- The test relies on the `toggleIndex` property being an EventEmitter that can be spied upon.

## Configuration
No configuration.
