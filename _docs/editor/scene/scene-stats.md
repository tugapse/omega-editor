## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SceneStats | [src/editor/scene/scene-stats.ts](/src/editor/scene/scene-stats.ts) |

This component is responsible for calculating and exposing key performance metrics related to the contents of a game scene. It iterates over the scene's objects to tally various elements such as entities, meshes, triangles, instances, lights, and terrain chunks, providing a snapshot of the scene's complexity for diagnostic purposes.

It functions as a utility service layer, providing data aggregation based on the current state of the scene object passed to it. It reads the state from the scene structure without modifying it, making it suitable for periodic performance monitoring within the engine's rendering loop or stats panel.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| SceneStats | Interface | Defines the structure for scene statistics, containing counts for entities, meshes, triangles, instances, lights, and terrain chunks. |
| sceneStats | Function | Calculates and returns a `SceneStats` object by traversing the provided `Scene` object. Returns an empty `SceneStats` if the scene is null or undefined. |
| compactCount | Function | Converts a raw numerical count into a human-readable, compact string format (e.g., 1234 becomes "1.2k", 2500000 becomes "2.5M"). |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `sceneStats` function initializes a `SceneStats` object and iterates through `scene.objects`. For each object, it increments counters based on object type (`Light`), activity status, and the types of its attached behaviors. It specifically checks for `RendererBehaviour` instances to count meshes and triangles, differentiating between standard and `InstancedMeshRendererBehaviour` to track instances.
- **Side Effects:** None. The function reads the state of the input `Scene` object but does not modify it, interact with the network, or access the filesystem.
- **Error Handling:** The function gracefully handles cases where the input `scene` is `null` or `undefined` by immediately returning a zeroed `SceneStats` object. It also includes checks to skip objects that are transient or inactive.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [omega-game-engine](/omega-game-engine.md)