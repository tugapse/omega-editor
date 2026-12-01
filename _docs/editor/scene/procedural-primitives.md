## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **Procedural Primitives** | [src/editor/scene/procedural-primitives.ts](/src/editor/scene/procedural-primitives.ts) |

This component provides implementations for geometric primitives—specifically `CylinderPrimitive` and `TorusPrimitive`—that are not natively shipped by the core engine. These classes generate complex mesh data inline, allowing scenes to load these custom shapes as standard `MeshData` objects. The primitives are designed to match the vertex layout and winding conventions used by the engine's built-in shapes, ensuring seamless integration into the rendering pipeline.

These primitives function as concrete data generators within the scene construction phase. They are responsible for calculating the vertices, normals, texture coordinates (UVs), and indices required to define 3D shapes mathematically. They fit into the data model layer, providing reusable, complex geometry definitions that are then consumed by the rendering system, potentially alongside other components like [MeshData](/omega-game-engine.md) if they were to be serialized or managed externally.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `CylinderPrimitive` | Class | Constructs a capped cylinder geometry. Accepts optional `radius`, `height`, and `slices` parameters to define its dimensions and resolution. |
| `TorusPrimitive` | Class | Constructs a torus geometry. Accepts optional `radius`, `tubeRadius`, `radialSegments`, and `tubularSegments` to define its shape and resolution. |

## 3. Implementation Details & Side Effects
- **Core Logic:** `CylinderPrimitive` generates geometry by constructing two rings (top and bottom) and connecting them with side faces, followed by adding center vertices and rings for the caps. `TorusPrimitive` uses parametric equations to generate vertices based on two angles ($\phi$ and $\theta$), forming the ring and tube structure, and then generates indices to form the mesh faces.
- **Side Effects:** None. The classes only perform mathematical calculations and construct internal arrays of vertex data.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine](/omega-game-engine.md)