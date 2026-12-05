## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainSnap | [editor/scene/terrain-snap.ts](/editor/scene/terrain-snap.ts) |

This component provides utility functions for managing the placement and interaction of terrain objects within a scene. Its primary responsibility is to calculate precise geometric positions for new terrains so they seamlessly abut existing terrains, ensuring that their ground surfaces meet correctly at shared boundaries. It also includes logic for smoothly blending terrain heights across these shared edges.

This module functions as a geometric and placement service within the broader application architecture. It relies on core engine types like `TerrainBehaviour` and `SceneEntity` to perform calculations such as determining the bounding box (`Footprint`) of terrains, finding adjacent terrains (`otherTerrains`), and applying positional adjustments (`snapPosition`, `placeBeside`). The final height modification is handled by `stitchTerrain`, which interacts directly with terrain data structures.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `Footprint` | Interface | Defines a rectangular area on the ground using corner coordinates (x0, z0, x1, z1). |
| `terrainFootprint` | Function | Calculates the world-space bounding box (`Footprint`) for a given `TerrainBehaviour` at an optional specified position. |
| `otherTerrains` | Function | Filters a list of `SceneEntity` objects to return only those containing a `TerrainBehaviour`, excluding a specified terrain. |
| `placeBeside` | Function | Determines the necessary offset (`x`, `z`) and adjacency index (`beside`) for a new terrain to be placed immediately next to the terrain that extends furthest in the positive X direction among a set of neighbors. |
| `centredPosition` | Function | Calculates the world coordinates (`x`, `z`) that center a terrain's grid area onto the world origin. |
| `placeNewTerrain` | Function | Orchestrates the placement of a new terrain entity into the scene, either centering it if no neighbors exist or placing it adjacent to the existing terrain cluster. |
| `snapPosition` | Function | Adjusts a proposed position (`pos`) based on proximity to neighboring terrain footprints, snapping the position along axes where the distance is within a specified `threshold`. |
| `stitchDistance` | Function | Calculates the maximum blending distance (in meters) used when stitching terrain heights, capped at a maximum value. |
| `stitchTerrain` | Function | Modifies the height data of a terrain within a specified blending radius around its neighbors, ensuring height continuity at shared edges. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses geometric calculations based on terrain grid areas and world positions. `placeBeside` identifies the easternmost neighbor to define the placement vector. `stitchTerrain` iterates over grid cells near the terrain boundaries, calculating a weighted average of the neighbor's height and the terrain's current height to achieve a smooth transition.
- **Side Effects:** `placeNewTerrain` and `stitchTerrain` directly mutate the state of `SceneEntity` transforms (setting local positions) and the height data within `TerrainBehaviour` instances.
- **Error Handling:** `placeNewTerrain` checks if a `TerrainBehaviour` exists on the entity before proceeding. `stitchTerrain` checks if any neighboring boxes overlap the own terrain's footprint before attempting height modification.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine` (Used for `gridArea`, `SceneEntity`, `TerrainBehaviour`).
- **Internal:** [editor/scene/terrain-snap.ts](/editor/scene/terrain-snap.ts)
