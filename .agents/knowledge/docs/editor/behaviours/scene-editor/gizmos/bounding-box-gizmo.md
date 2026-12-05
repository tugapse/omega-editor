## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| BoundingBoxGizmo | [editor/behaviours/scene-editor/gizmos/bounding-box-gizmo.ts](/editor/behaviours/scene-editor/gizmos/bounding-box-gizmo.ts) |

This component is responsible for visualizing the wireframe representation of a geometric bounding box within the scene editor environment. Its primary function is to translate the mathematical properties of a `BoundingBox` object into visible lines rendered on the screen, allowing users to visually inspect the extent of an entity.

It serves as a presentation utility within the scene editor's rendering pipeline. It relies on the `RendererBehaviour` to handle the actual drawing operations, abstracting the rendering specifics away from the gizmo logic itself.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `BoundingBoxGizmo` | Class | Manages the visual representation and drawing logic for a bounding box. |
| `drawBoundingBox` | Method | Draws the wireframe of a bounding box, optionally applying padding. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `drawBoundingBox` method calculates eight corner points (four for the near face, four for the far face) based on the input `BoundingBox` dimensions and an optional spacing parameter. It then uses the internal `renderer` to draw the twelve edges connecting these points, forming the wireframe structure.
- **Side Effects:** Interacts with the rendering system via the injected `RendererBehaviour` to draw lines.
- **Error Handling:** None explicitly documented; relies on the underlying `omega-game-engine` types for input validity.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine` (Color, Colors, RendererBehaviour, BoundingBox, Vector3)
- **Internal:** [editor/behaviours/scene-editor/gizmos/bounding-box-gizmo.ts](/editor/behaviours/scene-editor/gizmos/bounding-box-gizmo.ts)
