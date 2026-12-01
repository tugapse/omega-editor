## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Camera Focus Utilities | [src/editor/scene/camera-focus.ts](/src/editor/scene/camera-focus.ts) |

This component provides mathematical utilities necessary for camera positioning and focusing within a 3D scene. Its primary responsibility is to calculate the correct camera position (`focusPosition`) required to frame a specific target object while maintaining a specified field of view, and to determine the effective drawing radius of entities within the scene (`entityRadius`).

These functions serve as core geometric services, fitting into the scene rendering and camera management services of the application. They operate on scene graph data provided by the [Scene](/omega-game-engine/Scene.md) and [SceneEntity](/omega-game-engine/SceneEntity.md) types, helping to ensure the camera view is correctly bounded around the relevant geometry.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `entityRadius` | Function | Calculates the maximum radius required to encompass all visible objects relative to a given entity within the scene. |
| `focusPosition` | Function | Calculates the world position where the camera should be placed to frame a target point without changing its viewing direction, accommodating a specified radius and field of view. |
| `focusPointDistance` | Function | Clamps the camera's distance from a focused point to a predefined, safe range (8m to 80m), ensuring stable camera behavior. |

## 3. Implementation Details & Side Effects
- **Core Logic:** `entityRadius` iterates through all objects in the scene, checks if they are descendants of the target entity, and uses world bounds checks to find the maximum distance from the entity's origin to any object's bounding sphere. `focusPosition` uses trigonometry based on the field of view and target radius to calculate the necessary distance along the negative forward vector. `focusPointDistance` applies simple min/max clamping logic.
- **Side Effects:** None.
- **Error Handling:** `entityRadius` handles null/undefined scene objects gracefully by defaulting to an array containing only the entity itself. `focusPointDistance` handles non-finite input values by defaulting to 20.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine/Scene.md](/omega-game-engine/Scene.md), [omega-game-engine/SceneEntity.md](/omega-game-engine/SceneEntity.md)