## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| GizmosBoxBehaviour | [editor/behaviours/scene-editor/gizmos-behaviour.ts](/editor/behaviours/scene-editor/gizmos-behaviour.ts) |

This component is responsible for rendering and managing interactive manipulation gizmos (such as translation, rotation, and scaling handles) attached to selected entities within the editor environment. It provides visual feedback for the bounding boxes of selected and hovered entities, allowing users to precisely interact with object transformations in a 3D scene.

It functions as a core visual controller within the editor's scene manipulation layer. It relies heavily on the `EditorService` to subscribe to global state changes, such as the active `GizmoMode` and `TransformSpace`, ensuring the gizmos react correctly to the application's current operational context.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `GizmosBoxBehaviour` | Class | Manages the rendering and interaction logic for 3D manipulation gizmos. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages the rendering loop (`draw()`) by determining the active gizmo mode (Translate, Scale, Rotate) and drawing the corresponding visual aids (cones, planes, boxes) using specialized helper classes. Interaction is handled in `handleGizmoInteraction()`, which uses raycasting and a pixel reader to detect handle clicks and drag movements. Transformation updates are performed by calculating the intersection of the mouse ray with the gizmo's plane of action, applying movement/scaling/rotation to the `SceneEntity`'s `Transform`, and subsequently snapping terrain if applicable.
- **Side Effects:** Interacts heavily with the rendering context (`_gl`), reads/writes to the GPU via shaders and textures (`pickingTexture`), and mutates the state of `SceneEntity` transforms when dragging occurs. It also interacts with the filesystem/external state indirectly via `snapTerrain` and `stitchDroppedTerrain` which call functions from `../../scene/terrain-snap`.
- **Error Handling:** The component checks for null references on `this.shader` and `this.selectedEntity` before performing drawing or interaction logic to prevent runtime crashes.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`, `omega-game-engine` (and its internal types like `BoundingBox`, `Camera`, `RendererBehaviour`, etc.).
- **Internal:** [EditorService](/../../services/editor.service.md), [TerrainBehaviour](/../../scene/terrain-behaviour.md), [RendererBehaviour](/omega-game-engine/renderer-behaviour.md), [ConeHelper](/./cone.helper.md), [CubeHelper](/./cube.helper.md), [PlaneHelper](/./plane.helper.md), [Raycast](/./raycast.md), [TorusHelper](/./torus.helper.md), [ScaleBoxHelper](/./scale-box.helper.md).
