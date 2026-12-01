## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainSnap | [src/editor/scene/terrain-snap.ts](/src/editor/scene/terrain-snap.ts) |

This component provides utility functions for managing the placement, positioning, and surface blending of terrain entities within a scene. Its primary responsibility is to ensure that newly placed or moved terrains correctly abut existing terrains, either by snapping their edges together or by smoothly blending their ground heights at shared boundaries.

This code functions as a core geometric and placement utility layer within the scene management system. It relies on `omega-game-engine` components like `SceneEntity` and `TerrainBehaviour` to interact with the scene graph, specifically using functions like [omega-game-engine/gridArea](/omega-game-engine/gridArea.md) to calculate spatial data for placement logic.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `Footprint` | Interface | Defines the bounding box coordinates (x0, z0, x1, z1) of a terrain on the ground plane. |
| `terrainFootprint` | Function | Calculates the world-space bounding box (`Footprint`) for a given `TerrainBehaviour`, optionally offset by a specified position. |
| `otherTerrains` | Function | Filters a list of `SceneEntity` objects to return only `TerrainBehaviour` instances that are not transient and are not the specified `except` terrain. |
| `placeBeside` | Function | Determines the required world position offset (`x`, `z`) for a new terrain to be placed immediately adjacent to the existing terrain that extends furthest east among a list of neighbors. |
| `centredPosition` | Function | Calculates the world position (`x`, `z`) required to center a terrain's grid area around the world origin (0, 0). |
| `placeNewTerrain` | Function | Handles the complete placement logic for a new terrain entity: it either centers it in the world or places it adjacent to existing terrains, setting the correct height and calling `stitchTerrain`. |
| `snapPosition` | Function | Adjusts a proposed position (`pos`) for a terrain by checking proximity to neighboring terrains, snapping the position along axes where the distance is within the specified `threshold`. |
| `stitchDistance` | Function | Calculates the maximum distance (in meters) over which terrain height blending should occur, capped at a maximum value. |
| `stitchTerrain` | Function | Modifies the heights of a terrain's grid cells near its neighbors to create a smooth transition between terrains, based on the calculated blend distance. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component implements geometric calculations for terrain placement (e.g., `placeBeside` finds the easternmost neighbor), positional snapping (`snapPosition` uses an axis-based proximity check), and height blending (`stitchTerrain` iterates over grid cells, calculating a weighted average height based on distance to neighbors).
- **Side Effects:** Mutates the state of `TerrainBehaviour` instances by directly modifying their grid heights (`c.heights[k] += ...`) and updating the entity's transformation matrices (`entity.transform.updateMatrices()`). It also uses `terrain.beginStroke()` and `terrain.endStroke()` for undo tracking.
- **Error Handling:** `placeNewTerrain` checks if `TerrainBehaviour` exists on the entity before proceeding. `stitchTerrain` filters out neighbors that do not overlap spatially with the terrain being modified.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:**
    - [omega-game-engine/gridArea](/omega-game-engine/gridArea.md)
    - [omega-game-engine/SceneEntity](/omega-game-engine/SceneEntity.md)
    - [omega-game-engine/TerrainBehaviour](/omega-game-engine/TerrainBehaviour.md)