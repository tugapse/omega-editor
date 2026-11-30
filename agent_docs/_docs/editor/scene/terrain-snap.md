## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainSnap | [src/editor/scene/terrain-snap.ts](/src/editor/scene/terrain-snap.ts) |

This component provides utility functions for managing the placement, positioning, and geometric interaction of terrain entities within a scene. Its primary responsibility is to implement snapping logic—allowing new terrains to align precisely with existing terrains along shared edges, and bending the terrain height profiles to meet neighbors smoothly at these boundaries.

This module functions as a core geometric and placement service within the scene management layer. It relies on the `omega-game-engine` for core entity and terrain data structures, such as `SceneEntity` and `TerrainBehaviour`, to calculate positions and perform height modifications, fitting into the scene construction and manipulation pipeline.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `Footprint` | Interface | Defines the bounding box coordinates (x0, z0, x1, z1) of a terrain on the ground plane. |
| `terrainFootprint` | Function | Calculates the `Footprint` of a given `TerrainBehaviour`, optionally adjusting the calculation based on a provided world position. |
| `otherTerrains` | Function | Filters a list of `SceneEntity` objects to return only `TerrainBehaviour` instances that are not transient and are not the specified `except` terrain. |
| `placeBeside` | Function | Determines the required world position offset for a terrain (`own`) to be placed immediately adjacent to a set of other terrains (`others`), based on the easternmost neighbor. |
| `centredPosition` | Function | Calculates the ideal world position for a terrain to be centered within the world grid, based on its grid area. |
| `placeNewTerrain` | Function | Handles the placement of a new, unplaced terrain entity into the scene. It either centers it if no neighbors exist or positions it adjacent to the neighbors, then calls `stitchTerrain`. |
| `snapPosition` | Function | Adjusts a proposed world position (`pos`) of a terrain based on proximity to neighboring terrains, snapping coordinates to align with edges within a specified `threshold`. |
| `stitchDistance` | Function | Calculates the blending distance used when bending terrain heights, capped at a maximum value derived from the terrain's settings. |
| `stitchTerrain` | Function | Modifies the height data of a terrain to smoothly blend its surface with its neighbours' surfaces near shared edges, returning true if any height changes occurred. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses geometric calculations based on bounding boxes (`Footprint`) to determine adjacency and placement. `placeBeside` finds the easternmost neighbor to establish the placement reference. `stitchTerrain` iterates over the terrain's grid cells, calculating a weighted average height based on the distance to the nearest neighbor's surface within a defined blend radius, using a smooth interpolation function.
- **Side Effects:** The function `stitchTerrain` mutates the height data (`c.heights`) and increments the height version (`c.heightVersion++`) of the `TerrainBehaviour` instances. It also calls `terrain.beginStroke('heights')` and `terrain.endStroke()` when `undoable` is true, interacting with the terrain's history system.
- **Error Handling:** `placeNewTerrain` checks if `terrain` or `others` are undefined before proceeding. `snapPosition` uses null coalescing (`??`) to default displacement to zero if no snapping occurs on an axis. `stitchTerrain` filters out neighbours whose bounding boxes do not overlap with the own terrain's footprint.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `Math` (standard JavaScript Math object).
- **Internal:** [omega-game-engine](/omega-game-engine.md)