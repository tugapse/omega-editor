# TerrainPlacement (`src/editor/terrain/creation/terrain-placement.ts`)

This file provides static utilities for calculating the spatial footprint, positioning, and snapping of terrain entities within a scene, ensuring terrains align correctly when placed adjacent to one another.

## Look here to
- How to calculate the ground area footprint (`Footprint`) for a given `TerrainBehaviour`.
- How to programmatically place a new terrain entity, either centered or adjacent to existing ones.
- What the required offset is to place a new terrain directly beside an existing set of terrains.
- How to adjust a proposed position to snap its edges against nearby terrains using a tolerance.
- How to retrieve all non-transient `TerrainBehaviour` instances in a scene, excluding one specific terrain.

## Not here
- The definition of a terrain's physical properties or grid structure (handled by `TerrainBehaviour` and `Heightmaps`).
- The logic for stitching terrains together after placement (handled by `TerrainStitcher` ([./terrain-stitcher.md](/src/editor/terrain/creation/terrain-stitcher.md)).).
- The definition of scene entities or their transforms (handled by `SceneEntity` and `omega-game-engine`).

## How it works
### Placing a new terrain centered
1. Call `TerrainPlacement.others(objects, terrain)` to get all existing terrains excluding the new one.
2. If `others.length` is 0, call `TerrainPlacement.centred(terrain)` to calculate the origin-centered position.
3. Set the `entity.transform.localPosition` using the calculated center coordinates.
4. Call `entity.transform.updateMatrices()` to apply the position.

### Placing a new terrain adjacent to others
1. Call `TerrainPlacement.others(objects, terrain)` to get all existing terrains excluding the new one.
2. If `others.length` is greater than 0, calculate the new terrain's footprint using `TerrainPlacement.footprint(terrain, { x: 0, z: 0 })`.
3. Determine the required offset using `TerrainPlacement.beside(own, others.map((t) => TerrainPlacement.footprint(t)))`.
4. Retrieve the height (`y`) from the neighbour identified by `spot.beside` using its world position.
5. Set the `entity.transform.localPosition` using the calculated offset (`spot.x`, `y`, `spot.z`).
6. Call `entity.transform.updateMatrices()` to apply the position.
7. Call `TerrainStitcher.stitch(terrain, others, false)` to finalize the connection.

### Snapping a position
1. Define a helper function `axis` to find the best alignment distance against a set of edges within a `threshold`.
2. Define a helper function `near` to filter surrounding terrains (`others`) that are within the `threshold` of the proposed position.
3. Calculate the potential X and Z adjustments (`dx`, `dz`) by calling `axis` on the proposed position's edges against the filtered `close` terrains.
4. Return the new position (`pos.x + dx ?? 0`, `pos.z + dz ?? 0`) and a boolean indicating if any snapping occurred.

## Changing it
### Adjusting the adjacency calculation logic
1. Modify `TerrainPlacement.beside` to change how the "furthest eastern edge" is determined when calculating the offset.
2. If the logic changes, ensure the calling code in `TerrainPlacement.placeNew` still correctly interprets the returned `{ x, z, beside }` structure.

### Changing the snapping tolerance or axis calculation
1. Modify the `threshold` parameter passed to `TerrainPlacement.snap` or adjust the internal `threshold` used within the `axis` helper function.
2. If the snapping behavior is altered, review how `TerrainPlacement.placeNew` uses the result of `snap` to ensure the new terrain is placed correctly relative to the neighbours.

## Contracts & pitfalls
- `TerrainPlacement.footprint` assumes `terrain.transform.localScale` defaults to 1 if not present when calculating the footprint.
- `TerrainPlacement.beside` relies on `others` being non-empty; if empty, it returns a zero offset with `beside: -1`.
- `TerrainPlacement.placeNew` relies on `TerrainStitcher.stitch` being called correctly after adjacent placement to maintain terrain integrity.
- `TerrainPlacement.snap` uses `dx ?? 0` and `dz ?? 0` as fallbacks if no snapping occurs, meaning the original position is used if no neighbours are close enough.

## Configuration
No configuration.
