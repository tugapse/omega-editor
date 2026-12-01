## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **BoundingBoxGizmo** | [src/editor/behaviours/scene-editor/gizmos/bounding-box-gizmo.ts](/src/editor/behaviours/scene-editor/gizmos/bounding-box-gizmo.ts) |

This component is responsible for visually representing the wireframe of a three-dimensional bounding box within the scene editor. It takes a `BoundingBox` object and renders its edges using the provided rendering context, allowing users to visualize the spatial extent of an entity.

It functions as a visual utility layer within the scene editor architecture. It relies on the `RendererBehaviour` to execute drawing commands, integrating it into the rendering pipeline managed by the editor's behaviour system.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `BoundingBoxGizmo` | Class | Manages the drawing logic for a bounding box. |
| `selectedBoundingBoxColor` | Property | The color used to render the bounding box when selected. |
| `selectedBoundingBoxLineWidth` | Property | The thickness of the lines used to draw the bounding box. |
| `drawBoundingBox` | Method | Draws the wireframe of a given `BoundingBox`, optionally applying padding. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `drawBoundingBox` method calculates the eight corner points of the bounding box, adjusted by an optional `spacing` parameter. It then draws the twelve edges connecting these points using the `renderer.drawLine` method, effectively creating a wireframe representation.
- **Side Effects:** Interacts with the external state managed by the `RendererBehaviour` by calling `this.renderer.drawLine()`.
- **Error Handling:** None explicitly implemented; relies on the underlying `RendererBehaviour` to handle rendering errors.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** [omega-game-engine/Color](/omega-game-engine/Color.md), [omega-game-engine/Colors](/omega-game-engine/Colors.md), [omega-game-engine/RendererBehaviour](/omega-game-engine/RendererBehaviour.md), [omega-game-engine/BoundingBox](/omega-game-engine/BoundingBox.md), [omega-game-engine/Vector3](/omega-game-engine/Vector3.md)