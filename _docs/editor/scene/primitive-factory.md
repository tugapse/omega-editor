## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PrimitiveFactory | [src/editor/scene/primitive-factory.ts](/src/editor/scene/primitive-factory.ts) |

This component is responsible for defining and generating various geometric primitives that can be instantiated within the editor's scene. It provides a standardized interface, `PrimitiveDefinition`, allowing the editor UI to select and create different shapes like Cubes, Spheres, and custom lathe-generated shapes. The core functionality revolves around providing factory methods to build the necessary mesh data for these shapes.

Architecturally, this file acts as a factory service within the scene management layer. It translates high-level primitive requests (from the editor menu) into concrete, renderable scene elements by utilizing primitives from `./procedural-primitives` and constructing them into a `SceneEntity` via the `createPrimitiveEntity` function, which relies on components like `MeshRendererBehaviour` and `LitMaterial` from the core engine.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PrimitiveDefinition` | Interface | Defines the structure for a primitive, including its display name, description, and a function to generate its `MeshData`. |
| `PRIMITIVES` | Array | A constant array containing all available `PrimitiveDefinition` objects for scene instantiation. |
| `capsuleProfile` | Function | Calculates the profile points for a capsule shape used by lathe primitives. |
| `createPrimitiveEntity` | Function | Asynchronously constructs a complete `SceneEntity` containing a mesh, renderer, and a white lit material based on a provided `PrimitiveDefinition`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `PRIMITIVES` array initializes various shapes by calling constructors from imported primitive classes (e.g., `new CubePrimitive()`). The `createPrimitiveEntity` function orchestrates the setup: it instantiates a `SceneEntity`, creates a `Mesh`, populates it with the primitive's `MeshData`, sets up a `LitMaterial` using a texture from `BuiltinTextures.white`, and finally attaches a `MeshRendererBehaviour` to the entity.
- **Side Effects:** The `createPrimitiveEntity` function performs asynchronous operations (`await Resources.for(gl).getTexture(...)`) which involves interaction with the rendering context (`gl`) to load resources.
- **Error Handling:** No explicit error handling (try/catch) is present in the provided code.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `Math` (used within `capsuleProfile`).
- **Internal:**
    - [omega-game-engine](/omega-game-engine.md) (Imports: `CubePrimitive`, `BuiltinTextures`, `Resources`, `LitMaterial`, `LitShader`, `Mesh`, `MeshData`, `MeshRendererBehaviour`, `PlanePrimitive`, `QuadPrimitive`, `SceneEntity`, `SpherePrimitive`, `LathePrimitive`)
    - [./procedural-primitives](/src/editor/scene/procedural-primitives.ts) (Imports: `CylinderPrimitive`, `TorusPrimitive`)