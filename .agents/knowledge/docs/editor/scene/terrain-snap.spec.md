# terrain-snap.spec.ts (`src/editor/scene/terrain-snap.spec.ts`)

This file contains unit tests verifying the core geometric and procedural logic for terrain placement, snapping, and stitching operations within the scene editor.

## Look here to
- verify the expected centered position calculation for a terrain chunk based on its grid size.
- test the logic for placing a new terrain entity adjacent to existing terrains (e.g., placing east).
- confirm that terrain edges correctly snap to nearby edges when within a specified proximity threshold.
- check the behavior of `stitchTerrain` when merging two terrains, specifically height continuity at the shared boundary.
- validate that `placeNewTerrain` correctly positions and merges a new terrain against a provided list of neighbors.

## Not here
- The implementation details of `SceneEntity` or `TerrainBehaviour` itself; these are imported from `omega-game-engine`.
- The definition of the `box` helper function; it is local to this test file.
- The actual rendering context (`gl`); it is mocked as `{}`.

## How it works
### Testing Centered Position
1. A grid function is defined to create a `TerrainBehaviour` with a specified number of chunks (`nx`, `nz`).
2. `centredPosition` is called on the resulting terrain to assert the expected world position relative to the origin based on the chunk dimensions.

### Testing Terrain Placement and Snapping
1. `placeBeside` is called with two bounding boxes to determine the placement spot, asserting the resulting coordinates.
2. `snapPosition` is called with a target box, a potential position, and a list of neighbors, asserting if the position was snapped and the resulting coordinates.

### Testing Terrain Stitching
1. Two terrain entities (`hill` and `flat`) are created using `terrainEntity`.
2. `stitchTerrain` is called, passing the `flat` terrain's behaviour and a list containing the `hill`'s behaviour.
3. Assertions verify that the height at the shared edge matches the input height (64) and that the internal heights are correctly modified (e.g., `h[2]` is between 0 and 64).

### Testing New Terrain Placement and Stitching
1. Two terrains (`hill` and `fresh`) are created.
2. `placeNewTerrain` is called, passing `fresh` and a list containing `hill`.
3. Assertions verify that `fresh`'s world position is correctly offset (e.g., to 64) and that the height at the shared edge is correctly set to match the neighbor's edge height (64).

## Changing it
### Adjusting Snapping Distance
1. Modify the distance parameter (e.g., `8`) passed to `snapPosition` in the test case.
2. Update the expected results in the corresponding `expect` assertions to reflect the new snapping tolerance.

### Changing Terrain Generation Parameters
1. Modify the parameters passed to `terrainEntity` (e.g., `resolution: 16`, `size: 64`).
2. Update the expected values in the `centredPosition` tests to match the new terrain dimensions.

## Contracts & pitfalls
- The `centredPosition` function relies on specific chunk sizing (e.g., 64x64 implied by the tests) to calculate the expected origin offset.
- `stitchTerrain` assumes the terrains being stitched share a valid, contiguous edge where height continuity is expected.
- `placeNewTerrain` assumes the provided neighbor list contains terrains whose boundaries align correctly with the new terrain's intended placement.

## Configuration
No configuration.
