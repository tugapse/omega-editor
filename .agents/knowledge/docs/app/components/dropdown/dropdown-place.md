# DropdownPlace (`app/components/dropdown/dropdown-place.ts`)

This file defines the `ScreenBox` interface and provides the `listShift` function, which calculates the optimal positioning offset for a dropdown list relative to its triggering button within a constrained window.

## Look here to
- How to calculate the necessary positional shift for a dropdown list relative to its button?
- What are the constraints for positioning a dropdown list within a window?
- How is the `listShift` function determining the final `x` and `y` coordinates?
- Where is the `ScreenBox` interface used to define screen boundaries?

## Not here
- Logic for rendering the actual dropdown list component.
- Definition of the window object structure beyond `{ width: number; height: number }`.

## How it works
### Calculating List Shift
1. `listShift` receives the current `list` box, the `button` box, the `window` dimensions, and an optional `margin`.
2. It first calculates the list's height and width.
3. It initially sets the potential top position (`top`) to the `button.bottom`.
4. It checks if placing the list below the button exceeds the window height minus the margin (`top + height > window.height - margin`).
5. If it overflows downwards, it attempts to place it above the button, checking if the top position (`button.top - height`) is within the margin constraints. If not, it defaults to the lowest possible position within the window constraints.
6. The horizontal position (`left`) is determined by ensuring it stays within the margin constraints relative to the button's left edge and the window's right edge.
7. The function returns the calculated offset `{ x: left - list.left, y: top - list.top }` relative to the list's original drawing position.

## Changing it
### Adjusting the default margin
1. Modify the default value of `margin` in the `listShift` function signature.
2. Update any calling sites that rely on the default margin to use the new value explicitly if necessary.

### Changing the overflow logic
1. Modify the condition `top + height > window.height - margin` within `listShift` to change when the vertical overflow check is triggered.
2. Adjust the fallback calculation for the top position if the initial placement fails to meet constraints.

## Contracts & pitfalls
- The `listShift` function assumes `list`, `button`, and `window` boxes are valid, non-negative rectangles.
- The returned `{ x, y }` offsets are relative to the original drawing position of the `list`.
- The horizontal positioning (`left`) is constrained by `Math.max(margin, Math.min(button.left, window.width - margin - width))`.

## Configuration
No configuration.
