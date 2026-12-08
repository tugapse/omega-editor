## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PrimitiveFactory | [editor/scene/primitive-factory.ts](/editor/scene/primitive-factory.ts) |

This component serves as a centralized factory for defining and instantiating various geometric primitives that can be added to a 3D scene within the editor. It encapsulates the definitions for standard shapes like Cubes, Spheres, and custom lathe-generated forms, providing a standardized interface for scene creation.

Architecturally, this module acts as a data provider and factory service. It exposes a list of `PrimitiveDefinition` objects, which are consumed by the `createPrimitiveEntity` function. This function then utilizes core engine components—such as `SceneEntity`, `Mesh`, `LitMaterial`, and `MeshRendererBehaviour`—to assemble a complete, renderable entity based on the provided primitive definition.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PrimitiveDefinition` | Interface | Defines the structure for a primitive, including its display name, description, and a function to generate its `MeshData`. |
| `PRIMITIVES` | Array | A constant array containing pre-configured `PrimitiveDefinition` objects for various geometric shapes. |
| `capsuleProfile` | Function | Calculates the profile points for a capsule shape used in lathe generation. |
| `createPrimitiveEntity` | Function | Asynchronously constructs a complete `SceneEntity` containing a mesh and a white lit material based on a given `PrimitiveDefinition`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `PRIMITIVES` array holds definitions where the `meshData` property is a zero-argument function that returns the specific geometric data structure (e.g., `new CubePrimitive()`). The `createPrimitiveEntity` function orchestrates the assembly: it creates a `SceneEntity`, generates the mesh data, creates a `LitMaterial` by fetching the white texture via `Resources.for(gl).getTexture(BuiltinTextures.white)`, and attaches a `MeshRendererBehaviour` to the entity.
- **Side Effects:** The `createPrimitiveEntity` function has side effects, specifically interacting with the rendering context (`gl`) to load textures via `Resources.for(gl).getTexture()`, and it mutates the state of the returned `SceneEntity` by adding the `MeshRendererBehaviour`.
- **Error Handling:** The function is asynchronous (`async`) and returns a `Promise<SceneEntity>`, implying potential asynchronous operations (like texture loading) are handled via promise resolution. No explicit `try...catch` blocks are present for runtime errors.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None explicitly listed beyond the imported engine modules.
- **Internal:**
    - [omega-game-engine](/omega-game-engine.md) (Used for primitives and engine types)
    - ./procedural-primitives (Local module dependency)
