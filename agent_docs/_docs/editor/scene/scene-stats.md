## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SceneStats | [src/editor/scene/scene-stats.ts](/src/editor/scene/scene-stats.ts) |

This component is responsible for calculating and aggregating various performance metrics related to the contents of a scene. It provides a snapshot of the scene's complexity, counting entities, meshes, triangles, instances, lights, and terrain chunks by iterating over the scene's objects and their associated behaviors.

It functions as a diagnostic utility, providing data to the Engine Stats panel. It reads the state already known by the renderers without modifying the scene state, fitting into the application's monitoring and performance analysis service layer.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SceneStats` | Interface | Defines the structure for scene statistics, holding counts for entities, meshes, triangles, instances, lights, and terrain chunks. |
| `sceneStats` | Function | Calculates and returns a `SceneStats` object by walking the provided `Scene` object. It returns an empty stats object if the scene is null or undefined. |
| `compactCount` | Function | Converts a raw numerical count into a human-readable string format (e.g., 1234 becomes "1.2k", 2500000 becomes "2.5M"). |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `sceneStats` function iterates through `scene.objects`. For each object, it checks if it's a `Light` or if it's active. It then iterates through the object's behaviors, specifically looking for `RendererBehaviour` instances that draw triangles. It aggregates counts based on the behavior type (e.g., `InstancedMeshRendererBehaviour` increments `instances`, `TerrainChunkRenderer` increments `terrainChunks`).
- **Side Effects:** None. The function reads the state of the provided `Scene` object but does not modify it.
- **Error Handling:** The function gracefully handles a null or undefined `scene` input by immediately returning a zeroed `SceneStats` object.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [omega-game-engine](/omega-game-engine.md)