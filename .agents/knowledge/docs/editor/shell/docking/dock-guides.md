# DockGuides (`src/editor/shell/docking/dock-guides.ts`)

This file defines the geometric structures and static methods necessary to calculate potential drop targets (guides) and preview areas within the application's docking workspace.

## Look here to
- determine the coordinates for all possible drop targets when a window is dragged over the workspace
- find out which `DockZone` a specific pixel coordinate falls within the calculated guides
- calculate the resulting `Box` dimensions for a window preview based on a specific `DockZone`
- understand the fixed size and spacing constants used for the docking guides

## Not here
- The definition of `DockZone` or `SizedZone` (see `./dock-zones.ts`).
- The overall application entry point or main loop logic ([main.md](/main.md)).

## How it works
### Calculating Dock Guides
1. Call `DockGuides.of({ workspace, main }: DockAreas)` providing the current `workspace` and `main` area.
2. The method calculates a set of five specific `DockGuide` instances (left, center, split, bottom, right) based on fixed constants (`GUIDE_SIZE`, `MARGIN`) and the geometry of `main` and `workspace`.
3. A helper function `guide` constructs the `DockGuide` object for each calculated position.

### Determining Zone at Coordinates
1. Call `DockGuides.zoneAt(guides: readonly DockGuide[], x: number, y: number)` providing the list of guides and a point (x, y).
2. The method iterates through the provided `guides` array and returns the `zone` of the first guide whose bounding box contains the input (x, y).

### Calculating Preview Box
1. Call `DockGuides.preview({ workspace, main, sizes }: DockAreas, zone: DockZone)` providing the areas and the target `zone`.
2. The method uses a `switch` statement on the input `zone` to determine the resulting `Box`.
3. For 'left' and 'right', it modifies the `workspace` box dimensions/position using values from `sizes`.
4. For 'bottom', it calculates a new box within the workspace's bottom edge.
5. For 'split', it calculates a box within the `main` area, constrained by `sizes.split`.
6. For 'center', it returns the `main` area directly.

## Changing it
### Adjusting Guide Size and Spacing
1. Modify the constant `GUIDE_SIZE` to change the visual size of the drop targets.
2. Modify the constant `MARGIN` to change the spacing between the guides and the edges.
3. If the guide calculation logic needs modification, update the `guide` helper function inside `DockGuides.of`.

### Changing Preview Logic for a Specific Zone
1. Locate `DockGuides.preview` and find the `case` corresponding to the desired `DockZone`.
2. Update the return value logic within that `case` to reflect the new desired geometry.
3. Ensure that any dependencies on `sizes` (e.g., `sizes.left`, `sizes.split`) are correctly handled or removed if the logic changes.

## Contracts & pitfalls
- The calculation in `DockGuides.of` assumes `workspace` and `main` are valid, non-zero-sized boxes derived from `DockAreas`.
- `DockGuides.zoneAt` relies on the input `guides` array being complete and correctly ordered if specific priority is required (though current implementation uses first match).
- `DockGuides.preview` relies on `sizes` containing valid numerical values for all relevant `DockZone` types (`left`, `right`, `bottom`, `split`).
- The `switch` statement in `DockGuides.preview` must cover all possible `DockZone` values defined in `./dock-zones.ts` to prevent unexpected behavior.

## Configuration
No configuration.
