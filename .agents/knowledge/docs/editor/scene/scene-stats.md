## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **SceneStats** | [editor/scene/scene-stats.ts](/editor/scene/scene-stats.ts) |

This component is responsible for calculating and aggregating various performance metrics related to the contents of a scene within the game engine. It provides a snapshot of the scene's complexity, including the count of entities, meshes, triangles, instances, lights, and terrain chunks, which is primarily intended for display in an Engine Stats panel.

It functions as a read-only utility that iterates over the scene's objects and their attached behaviors to gather rendering data. It fits into the application's monitoring and debugging layer, consuming the state provided by the core `Scene` object and related rendering behaviors like [RendererBehaviour](/omega-game-engine.md) and [TerrainChunkRenderer](/omega-game-engine.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `SceneStats` | Interface | Defines the structure for holding aggregated scene statistics (entities, meshes, triangles, etc.). |
| `sceneStats` | Function | Takes a `Scene` object and returns a `SceneStats` object containing the current scene metrics. |
| `compactCount` | Function | Converts a raw numerical count into a human-readable, compact string format (e.g., 1234 $\rightarrow$ "1.2k"). |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `sceneStats` function iterates through `scene.objects`. For each object, it checks if it's a `Light` or if it has active behaviors. It then iterates through the object's behaviors, specifically looking for `RendererBehaviour` instances. It calculates total triangles by summing `(indexCount / 3) * copies` for each relevant renderer, while also tracking entity types and instance counts based on the behavior type.
- **Side Effects:** None. The function reads the state from the provided `Scene` object but does not modify it or interact with external systems.
- **Error Handling:** If the input `scene` is `null` or `undefined`, the function immediately returns a zeroed `SceneStats` object.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** `omega-game-engine` (Contains `InstancedMeshRendererBehaviour`, `Light`, `RendererBehaviour`, `Scene`, `TerrainChunkRenderer`).
