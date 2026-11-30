## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| BoundingBoxGizmo | [src/editor/behaviours/scene-editor/gizmos/bounding-box-gizmo.ts](/src/editor/behaviours/scene-editor/gizmos/bounding-box-gizmo.ts) |

This component is responsible for visualizing the wireframe representation of a three-dimensional bounding box within the editor viewport. It takes a `BoundingBox` object and draws its edges using a rendering context provided by the `RendererBehaviour`. The gizmo allows users to visually inspect the spatial extent of selected entities in the scene.

It functions as a specialized visual aid within the scene editing workflow. It relies on the `RendererBehaviour` to execute drawing commands, integrating it into the broader rendering pipeline managed by the engine.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| BoundingBoxGizmo | Class | Manages the rendering logic for a bounding box visualization. |
| selectedBoundingBoxColor | Color | The color used to draw the bounding box, defaults to gray. |
| selectedBoundingBoxLineWidth | number | The thickness of the lines used for the bounding box visualization. |
| drawBoundingBox | Method | Draws the wireframe of a given `BoundingBox` using the internal renderer. Accepts an optional `spacing` parameter for padding. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `drawBoundingBox` method calculates the eight corner points of the bounding box, adjusted by a specified `spacing`. It then systematically draws the twelve edges connecting these points using `renderer.drawLine` to form the wireframe structure.
- **Side Effects:** Interacts with the external state managed by the `RendererBehaviour` by calling `this.renderer.drawLine()`.
- **Error Handling:** None explicitly documented; relies on the underlying `RendererBehaviour` for rendering stability.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** [omega-game-engine](/omega-game-engine.md)