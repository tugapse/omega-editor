## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **Procedural Primitives** | [src/editor/scene/procedural-primitives.ts](/src/editor/scene/procedural-primitives.ts) |

This component provides implementations for geometric primitives—specifically `CylinderPrimitive` and `TorusPrimitive`—that are not natively included in the core engine library. These classes extend `MeshData` to allow scenes to load complex, procedurally generated mesh data directly.

These primitives serve as fundamental building blocks for scene construction, allowing developers to instantiate standard shapes directly within scene definitions. They fit into the data model layer of the engine, providing concrete, ready-to-render mesh representations that conform to the engine's expected `MeshData` structure.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `CylinderPrimitive` | Class | Creates a capped cylinder mesh. Accepts optional `radius`, `height`, and `slices` parameters to define its geometry. |
| `TorusPrimitive` | Class | Creates a torus mesh lying on the XZ plane. Accepts optional `radius`, `tubeRadius`, `radialSegments`, and `tubularSegments` to define its geometry. |

## 3. Implementation Details & Side Effects
- **Core Logic:** `CylinderPrimitive` constructs its geometry by generating vertices and normals for the side walls (two rings) and then adding separate vertices and faces for the top and bottom caps. `TorusPrimitive` uses parametric equations involving two angles ($\theta$ and $\phi$) to generate the vertices, normals, and UVs for the torus surface. Both classes ultimately call `super()` with the generated arrays to finalize the `MeshData`.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine](/omega-game-engine.md)