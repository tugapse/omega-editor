## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| GizmosBoxBehaviour | [src/editor/behaviours/scene-editor/gizmos-behaviour.ts](/src/editor/behaviours/scene-editor/gizmos-behaviour.ts) |

This component is responsible for rendering and handling user interaction with 3D manipulation gizmos (such as translation, rotation, and scaling handles) within the scene editor. It manages the visual representation of these gizmos, allowing users to select entities, preview bounding boxes, and apply transformations to selected objects in real-time.

It functions as a critical controller within the scene editing subsystem, inheriting from [RendererBehaviour](/omega-game-engine/renderer-behaviour.md). It relies heavily on [EditorService](/src/editor/services/editor.service.md) to synchronize its state (like `GizmoMode` and `TransformSpace`) with the global editor environment, providing the primary interface for interactive scene manipulation.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `GizmosBoxBehaviour` | Class | Manages the rendering and interaction logic for scene manipulation gizmos. |
| `mouseClaimed` | Property | Boolean indicating if the gizmo interaction is currently active (handle selected or dragging). |
| `hoveredBoundingBoxColor` | Property | Color displayed for the bounding box of the currently hovered entity. |
| `hoveredBoundingBoxLineWidth` | Property | Line width for the bounding box of the currently hovered entity. |
| `hoveredBoundingBox` | Property | The bounding box of the entity currently under the mouse cursor. |
| `hoveredEntity` | Property | The entity currently under the mouse cursor. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component operates primarily in three phases: rendering, input handling, and interaction. Rendering involves drawing the bounding boxes of selected/hovered entities and drawing the active gizmo based on `gizmoMode` (Translate, Scale, Rotate). Interaction is managed via `handleGizmoInteraction`, which uses `AsyncPixelReader` to perform GPU-based picking on the gizmo geometry. Dragging logic (`dragTranslateEntity`, `dragScaleEntity`, `dragRotateEntity`) calculates the necessary transformation based on raycasting intersections with the gizmo plane to update the entity's transform. Terrain snapping and stitching are integrated during translation drag operations.
- **Side Effects:** Mutates the state of `SceneEntity` transforms (position, scale, rotation) upon successful drag operations. Interacts with the GPU via `WebGL2RenderingContext` for rendering and pixel reading. Subscribes to events from [EditorService](/src/editor/services/editor.service.md) to react to changes in `gizmoMode` and `transformSpace`.
- **Error Handling:** Fallbacks exist for null entities (`setTargetEntity`, `setHoveredEntity`). The `AsyncPixelReader` handles asynchronous GPU reads, and transformation logic includes checks to prevent division by zero or negative scaling during dragging.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `mat4`, `quat`, `vec3`).
- **Internal:**
    - [omega-game-engine](/omega-game-engine/index.md)
    - [EditorService](/src/editor/services/editor.service.md)
    - [TerrainBehaviour](/src/editor/behaviours/scene-editor/terrain-behaviour.md)
    - [Camera](/omega-game-engine/camera.md)
    - [RendererBehaviour](/omega-game-engine/renderer-behaviour.md)
    - [SceneEntity](/omega-game-engine/scene-entity.md)
    - [Color](/omega-game-engine/color.md)
    - [BoundingBox](/omega-game-engine/bounding-box.md)
    - [MeshData](/omega-game-engine/mesh-data.md)
    - [Transform](/omega-game-engine/transform.md)
    - [Vector3](/omega-game-engine/vector3.md)
    - [Shader](/omega-game-engine/shader.md)
    - [Texture](/omega-game-engine/texture.md)
    - [CanvasViewport](/omega-game-engine/canvas-viewport.md)
    - [Keybord](/omega-game-engine/keyboard.md)
    - [Mouse](/omega-game-engine/mouse.md)
    - [AsyncPixelReader](/src/editor/behaviours/scene-editor/async-pixel-reader.md)
    - [ConeHelper](/src/editor/behaviours/scene-editor/cone.helper.md)
    - [CubeHelper](/src/editor/behaviours/scene-editor/cube.helper.md)
    - [PlaneHelper](/src/editor/behaviours/scene-editor/plane.helper.md)
    - [Raycast](/src/editor/behaviours/scene-editor/raycast.md)
    - [TorusHelper](/src/editor/behaviours/scene-editor/torus.helper.md)
    - [ScaleBoxHelper](/src/editor/behaviours/scene-editor/scale-box.helper.md)
    - [GizmoMode](/src/editor/behaviours/scene-editor/gizmo-mode.enum.md)
    - [TransformSpace](/src/editor/behaviours/scene-editor/transform-space.enum.md)
    - [ShaderUniformsEnum](/omega-game-engine/shader-uniforms.enum.md)
    - [ColorMaterial](/omega-game-engine/color-material.md)
    - [Colors](/omega-game-engine/colors.md)
    - [CubePrimitive](/omega-game-engine/cube-primitive.md)
    - [DephFunction](/omega-game-engine/depth-function.md)
    - [TerrainBehaviour](/src/editor/behaviours/scene-editor/terrain-behaviour.md)
    - [otherTerrains](/src/scene/terrain-snap.ts)
    - [snapPosition](/src/scene/terrain-snap.ts)
    - [stitchTerrain](/src/scene/terrain-snap.ts)
    - [terrainFootprint](/src/scene/terrain-snap.ts)