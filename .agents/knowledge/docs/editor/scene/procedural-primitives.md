## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ProceduralPrimitives | [editor/scene/procedural-primitives.ts](/editor/scene/procedural-primitives.ts) |

This component provides implementations for geometric primitives—such as cylinders and tori—that are not natively included in the core engine library. Its primary responsibility is to procedurally generate the necessary vertex, normal, UV, and index data required to represent these complex 3D shapes. These generated shapes are designed to conform to the same vertex layout and winding rules as the engine's built-in primitives.

This file functions as a geometry generation utility within the scene definition layer. It extends the base `MeshData` class from the engine to create concrete, loadable mesh data structures. These custom primitives are used by scene components to define complex geometry that needs to be rendered, fitting into the broader data model structure alongside other scene elements like [MeshData](/omega-game-engine.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `CylinderPrimitive` | Class | Constructs a capped cylinder centered at the origin. Accepts optional radius, height, and slice count for customization. |
| `TorusPrimitive` | Class | Constructs a torus lying on the XZ plane centered at the origin. Accepts parameters for major radius, tube radius, and segment counts. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `CylinderPrimitive` constructs geometry by iterating over rings (top/bottom) and calculating vertices, normals, and UVs for the side and the two caps. The `TorusPrimitive` uses parametric equations (involving $\phi$ and $\theta$) to generate vertices and normals for the torus surface. Both classes ultimately call `super()` with the generated arrays.
- **Side Effects:** None. The code performs purely mathematical calculations and array manipulation in memory.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine](/omega-game-engine.md)
