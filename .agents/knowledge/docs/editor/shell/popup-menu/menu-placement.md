# MenuPlacement (`src/editor/shell/popup-menu/menu-placement.ts`)

This file defines the geometric structures (`MenuAnchor`, `MenuPosition`) and the logic (`MenuPlacement` class) required to calculate where a menu panel should be positioned on the screen based on its anchor point and size.

## Look here to
- how to calculate the screen coordinates (`MenuPosition`) for a menu based on its anchor (`MenuAnchor`)
- what the constants `EDGE` and `LIFT` control in menu placement calculations
- how to generate a `MenuAnchor` when the menu opens exactly at a specific screen point
- how to determine the left position when the menu is anchored to the right side (`'beside'`)

## Not here
- The definition of the menu panel's size or the screen's dimensions (these are passed as arguments).
- The logic for determining the menu's content or what it displays.

## How it works
### Calculating placement from a point
1. Call `MenuPlacement.atPoint(x, y)` to create a `MenuAnchor` where `left`, `right`, `top`, and `bottom` are all set to the input coordinates, and `side` is `'point'`.

### Calculating placement from an anchor
1. Call `MenuPlacement.place(anchor, size, screen)` using the desired `MenuAnchor`, the panel's `size`, and the `screen` dimensions.
2. If `anchor.side` is `'below'`, the function calculates the position ensuring the menu fits vertically, setting `top` to `anchor.bottom` and calculating `maxHeight` based on remaining screen height.
3. If `anchor.side` is `'point'`, the function calculates the position ensuring the menu fits within the screen boundaries using `within` helper function for both `left` and `top`.
4. If `anchor.side` is `'beside'`, the function first checks if the menu fits entirely to the right (`fits`). It then determines the `left` coordinate based on `fits` or a fallback calculation. Finally, it returns the position, adjusting `top` by subtracting `LIFT`.

## Changing it
### Adjusting screen padding constraints
1. Modify the constant `EDGE` to change the minimum pixel clearance kept free around the window edges.
2. Modify the constant `LIFT` to change the vertical offset between a submenu's first row and its parent's level when anchored beside.

### Changing how 'beside' placement resolves horizontal overflow
1. Modify the logic within `MenuPlacement.place` when `anchor.side === 'beside'`. Specifically, change the condition `fits || anchor.left - size.width < EDGE ? anchor.right : anchor.left - size.width` to alter how the starting `left` coordinate is chosen when the menu would otherwise exceed the screen width.

## Contracts & pitfalls
- The `within` helper function enforces that coordinates remain within `[EDGE, room - length - EDGE]`. Violating this assumption in the calling code will result in clipping at the edges.
- When `anchor.side` is `'beside'`, the calculation for `left` relies on the `fits` boolean, which checks if `anchor.right + size.width + EDGE <= screen.width`.
- The `maxHeight` calculation for `'below'` relies on `anchor.bottom` being a valid coordinate relative to the screen height.

## Configuration
No configuration.
