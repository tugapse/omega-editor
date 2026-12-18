# ColorFieldDirectiveSpec (`src/editor/shared/directives/color-field.directive.spec.ts`)

This file contains unit tests for the `ColorFieldDirective`, verifying its interaction with the color picker popover and its event handling behavior.

## Look here to
- verify the positioning logic for the color picker popover using `PopoverPosition`
- test that the color picker opens correctly and initializes with the directive's value
- confirm that native input and change events are logged when the color is modified via the popover
- check that the popover closes correctly upon specific pointer events

## Not here
- The implementation details of `ColorFieldDirective` itself (it is tested here).
- The definition of `PopoverPosition` (it is imported from `../color-popover/popover-position`).

## How it works
### Testing Popover Positioning
1. Call `PopoverPosition.beside` with specific coordinates and dimensions to calculate the resulting placement.
2. Assert the calculated `{ left, top }` matches the expected values for various input scenarios (e.g., near edges or center).

### Testing Picker Interaction Flow
1. Create a `Host` component fixture and append it to `document.body`.
2. Simulate a click on the input element to trigger the popover opening.
3. Assert that `popover()` returns a non-null element.
4. Simulate changing the hex value within the popover's text input and dispatching a 'change' event.
5. Assert that the `log` array captures the 'input' and 'change' events.
6. Simulate mouse down/up events on the color area within the popover.
7. Assert that subsequent events are logged correctly.
8. Simulate a 'pointerdown' event on the document body to test popover dismissal.
9. Simulate a final click on the input and destroy the fixture.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The tests rely on the existence and correct behavior of `PopoverPosition` and the structure of the DOM elements created by the directive.
- The test assumes that `popover()` correctly finds the element with the ID `editor-color-popover`.
- The test relies on specific event dispatching (`'change'`, `'mousedown'`, `'mouseup'`, `'pointerdown'`) to trigger expected state changes.

## Configuration
No configuration.
