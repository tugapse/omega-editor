# PopoverPosition (`editor/shared/color-popover/popover-position.ts`)

This file defines the geometric logic for calculating the precise screen coordinates where a popover should be positioned relative to the control that triggered it, ensuring it stays within view boundaries.

## Look here to
- How to calculate the position of a popover relative to a control's anchor and the window size?
- Where is the logic to determine if a popover should appear above or below its control?
- How to ensure the calculated popover position respects the window's edge constraints?

## Not here
- The definition of `Anchor` or `Size` structures; these are simple data carriers.
- The rendering or display logic of the popover itself.

## How it works
### Calculating position beside control
1. Calculate potential positions: `below` is set to `anchor.bottom + GAP`, and `above` is set to `anchor.top - GAP - size.height`.
2. Determine final vertical placement (`top`): If the space below (`below + size.height`) fits within the window height minus `EDGE`, OR if the space above (`above`) is less than `EDGE`, the position is set to `below`; otherwise, it is set to `above`.
3. Calculate final coordinates: The left position is determined by calling `PopoverPosition.inside` using `anchor.right - size.width`, and the top position is determined by calling `PopoverPosition.inside` using the calculated `top`.
4. `PopoverPosition.inside` ensures the coordinate (`at`) is clamped between `EDGE` and `room - size - EDGE` for the given `room`.

## Changing it
### Adjusting edge spacing
1. Modify the constants `EDGE` or `GAP` at the top of the file to change the minimum padding around the window or the control.
2. Update the logic within `PopoverPosition.beside` if the relationship between `below` and `above` needs to change (e.g., changing the condition for choosing `below` vs `above`).

## Contracts & pitfalls
- The `beside` method assumes `anchor`, `size`, and `view` inputs are valid and non-null.
- The positioning logic prioritizes staying within the window boundaries (`EDGE` constraint) over strict placement relative to the control.
- The `inside` helper strictly enforces bounds using `Math.max(EDGE, Math.min(at, room - size - EDGE))`.

## Configuration
No configuration.
