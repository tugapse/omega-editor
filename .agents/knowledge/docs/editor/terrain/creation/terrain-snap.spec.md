# terrain-snap.spec.ts (`src/editor/terrain/creation/terrain-snap.spec.ts`)

This file contains unit tests verifying the placement, snapping, and stitching logic for terrain entities within the omega-game-engine.

## Look here to
- verify how `TerrainPlacement.centred` calculates the origin position for a given grid size.
- check the behavior of `TerrainPlacement.beside` when placing a new terrain relative to existing ones.
- confirm that `TerrainPlacement.snap` correctly aligns an edge onto a nearby edge, respecting a distance threshold.
- test the `TerrainStitcher.stitch` function when merging two terrain behaviours, ensuring height continuity.
- see how `terrainEntity` constructs a basic `SceneEntity` with a defined height function.

## Not here
- The definition of `SceneEntity` or `TerrainBehaviour` itself; these are imported from `omega-game-engine`.
- The implementation details of `TerrainPlacement` or `TerrainStitcher`; these are imported from sibling files.
- The `Box` type definition is local to this test file.

## How it works
### Testing Centered Placement
1. Call `grid(nx, nz)` to create a `TerrainBehaviour` with an $nx \times nz$ grid.
2. Pass the resulting behaviour to `TerrainPlacement.centred()` to determine the expected world position relative to the origin.
3. For placement, instantiate a `SceneEntity`, add the behaviour, and call `TerrainPlacement.placeNew(e, [existing_terrain])` to verify the final world position.

### Testing Edge Snapping
1. Define a source bounding box (`box(0, 0, 64, 64)`) and a list of target bounding boxes.
2. Call `TerrainPlacement.snap(source_box, target_position, target_boxes, threshold)`.
3. Assert the resulting position and the `snapped` boolean flag.

### Testing Terrain Stitching
1. Create two terrain entities, one with a defined height function (`hill`) and one flat (`flat`).
2. Retrieve the `TerrainBehaviour` from the flat entity.
3. Call `TerrainStitcher.stitch(flat_tb, [hill_tb])` to merge them.
4. Assert that the height at the shared edge matches the expected transition value (e.g., 64).

## Changing it
### Adjusting Terrain Placement Logic
1. Modify the logic within `TerrainPlacement` (in `terrain-placement.ts`) if the centering or side-placement rules need adjustment.
2. Update the assertions in this spec file to match the new expected outcomes.

### Modifying Stitching Behavior
1. Change the implementation of `TerrainStitcher.stitch` (in `terrain-stitcher.ts`) to alter how height values are blended or merged.
2. Update the expected height values in the `meets the neighbour at the shared edge and fades further in` test case.

## Contracts & pitfalls
- The `grid` helper function assumes a fixed resolution and size when initializing `TerrainBehaviour`.
- `TerrainPlacement.centred` relies on specific mathematical assumptions about chunk distribution relative to the origin.
- `TerrainStitcher.stitch` assumes that the terrains being stitched are adjacent or overlapping in a way that allows for meaningful height comparison.
- The `terrainEntity` function hardcodes specific parameters for `TerrainBehaviour` initialization (`resolution: 16, size: 64, heightRange: [-64, 192], splatResolution: 16`).

## Configuration
No configuration.
