# MenuPlacement.spec.ts (`editor/shell/popup-menu/menu-placement.spec.ts`)

This file contains unit tests verifying the placement logic implemented in `MenuPlacement.place` for various menu anchoring scenarios.

## Look here to
- verify how `MenuPlacement.place` calculates coordinates when using `MenuPlacement.atPoint`
- check the boundary adjustments when placing a menu near screen edges using `MenuPlacement.atPoint`
- confirm the placement logic when anchoring a menu relative to a button area (`anchor` object)
- test the behavior when a menu exceeds screen height, specifically when using `MenuPlacement.atPoint`
- see how menus are positioned when anchored 'beside' a row element, especially when space is constrained

## Not here
- The definition or implementation of the `MenuPlacement` class or its methods.
- The actual rendering or display of the menu after placement is calculated.

## How it works
### Testing Menu Placement Logic
1. The test suite initializes a standard screen size (`{ width: 1000, height: 600 }`) and a standard menu size (`{ width: 200, height: 300 }`).
2. Tests call `MenuPlacement.place()` with various placement strategies (e.g., `MenuPlacement.atPoint(x, y)`, or an `anchor` object).
3. The function returns an object containing the calculated `{ left, top, maxHeight }` coordinates, which are then asserted against expected values based on boundary rules.

## Changing it
### Adjusting Edge Behavior for `atPoint`
1. Modify the expected return values in the `it('opens at the point, moved in from the edges', ...)` block to reflect new boundary constraints.
2. Update the test case assertions to match the desired new behavior for edge cases (e.g., near `(990, 590)`).

## Contracts & pitfalls
- The tests assume that `MenuPlacement.place` correctly handles screen boundaries, adjusting coordinates to prevent menus from being entirely off-screen.
- The logic for 'beside' placement relies on the `row` object having defined `left` and `right` properties.

## Configuration
No configuration.
