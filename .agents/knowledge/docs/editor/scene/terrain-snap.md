# Terrain Snap Logic (`src/editor/scene/terrain-snap.ts`)

This file contains utility functions for calculating the spatial relationships between terrains, specifically handling how new terrains are placed adjacent to existing ones and how their ground meshes are blended to meet at shared edges.

## Look here to
- determine the correct world position for a new terrain to sit next to existing ones (`placeNewTerrain`).
- calculate the exact bounding box footprint of a terrain given its position (`terrainFootprint`).
- find all other terrains in a scene excluding a specific one (`otherTerrains`).
- implement the snapping logic when moving a terrain to align its edges with others within a tolerance (`snapPosition`).
- understand how the terrain height is smoothly blended at shared boundaries (`stitchTerrain`).

## Not here
- The definition or implementation of `TerrainBehaviour` or `SceneEntity` itself (these are imported from `omega-game-engine`).
- The specific logic for terrain height sampling (`t.heightAt(qx, qz, true)`), which relies on the neighbour's terrain implementation.
- The mechanism for undoing height modifications, which relies on `terrain.beginStroke('heights')` and `terrain.endStroke()`.

## How it works
### Placing a New Terrain Centred
1. Call `centredPosition(terrain)` to calculate the world coordinates for the terrain's center based on its grid area.
2. Set the entity's local position to these calculated coordinates.
3. Update the entity's matrices.

### Placing a New Terrain Beside Others
1. Call `otherTerrains(objects, terrain)` to gather all existing terrains in the scene except the one being placed.
2. If `others` is not empty, calculate the footprint of the new terrain at the origin using `terrainFootprint(terrain, { x: 0, z: 0 })`.
3. Use `placeBeside` to determine the required offset (`spot`) relative to the existing terrains.
4. Determine the target height (`y`) from the neighbour identified by `spot.beside`.
5. Set the entity's local position using the calculated `spot.x`, `y`, and `spot.z`.
6. Update the entity's matrices.
7. Call `stitchTerrain(terrain, others, false)` to blend the terrain heights against the neighbours.

### Snapping a Position
1. Filter the list of `others` to find those that are near the proposed position using `near`.
2. Calculate the necessary adjustment along the X-axis using `axis` based on the X-coordinates of the near neighbours.
3. Calculate the necessary adjustment along the Z-axis using `axis` based on the Z-coordinates of the near neighbours.
4. Return the new position, incorporating the calculated adjustments (or zero if no snap occurred), and a boolean indicating if any snapping occurred.

### Stitching Terrain Heights
1. Determine the blending distance using `stitchDistance(terrain)`.
2. Identify neighbours whose footprints overlap with the own terrain's footprint using `terrainFootprint` and filtering.
3. Iterate over every cell (`c`) in the terrain's grid.
4. For each cell, iterate over its internal grid points (`i`, `j`).
5. For each point, check all overlapping neighbours to find the closest neighbour edge (`d`) within the `blend` distance.
6. If a target height is found, calculate the blending weight (`w`) based on the distance ratio (`s`).
7. Update the cell's height: `c.heights[k] += (target - c.heights[k]) * w`.
8. If any cell is touched, mark the terrain as changed and update its height version.

## Changing it
### Adjusting Terrain Placement Logic
1. Modify `placeBeside` if the logic for determining the "furthest east" neighbour needs to change (e.g., prioritizing north/south).
2. If the default placement height should be different, modify how `y` is retrieved in `placeNewTerrain` (currently uses `others[spot.beside].transform.worldPosition[1]`).
3. Ensure `terrainFootprint` correctly accounts for scale if the grid area calculation needs adjustment.

### Changing Height Blending Behavior
1. Modify `stitchDistance` if the maximum blending distance should be altered (currently capped at 32 or `size / 4`).
2. Adjust the `inset` value within `stitchTerrain` to change how close the sampling point is to the neighbour's edge.
3. Change the blending curve calculation in `stitchTerrain` by modifying the weight calculation: `const s = dist / blend, w = 1 - s * s * (3 - 2 * s);`.

## Contracts & pitfalls
- `placeNewTerrain` assumes that if `others` is empty, the terrain should be placed at the world origin's center.
- `stitchTerrain` relies on the neighbour's terrain having a valid `heightAt(qx, qz, true)` implementation for the blending to work.
- The `snapPosition` logic assumes that the threshold comparison (`Math.abs(d) < bestDist`) correctly identifies the closest edge within the allowed tolerance.
- `stitchTerrain` uses `terrain.history.save(c)` and `terrain.endStroke()` only if `undoable` is true; if `undoable` is false, height changes are permanent without history tracking.

## Configuration
No configuration.
