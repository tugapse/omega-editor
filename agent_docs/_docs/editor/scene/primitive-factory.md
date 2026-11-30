## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PrimitiveFactory | [src/editor/scene/primitive-factory.ts](/src/editor/scene/primitive-factory.ts) |

This component is responsible for defining and providing factory methods to instantiate various geometric primitives that can be added to a scene within the editor. It centralizes the definitions for standard shapes like Cubes, Spheres, and Planes, as well as procedural shapes generated via lathe operations (like Capsules and Cones).

It acts as a factory service within the editor's scene management layer. It translates high-level user requests (e.g., "Add a Cube") into concrete, renderable scene entities by leveraging primitives from [omega-game-engine](/omega-game-engine.md) and constructing them with appropriate rendering components like [MeshRendererBehaviour](/omega-game-engine.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PrimitiveDefinition` | Interface | Defines the structure for a primitive, including its display name, description, and a function to generate its mesh data. |
| `PRIMITIVES` | Array | A constant array containing definitions for all available geometric primitives. |
| `capsuleProfile` | Function | Generates the profile points defining a capsule shape for lathe operations. |
| `createPrimitiveEntity` | Function | Asynchronously constructs a complete `SceneEntity` containing a mesh and a white lit material based on a provided `PrimitiveDefinition`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `PRIMITIVES` array holds factory functions that instantiate specific primitive classes (e.g., `CubePrimitive`, `SpherePrimitive`). The `capsuleProfile` function uses trigonometric functions ($\sin, \cos$) to generate points defining a capsule's cross-section. `createPrimitiveEntity` orchestrates the creation of a `SceneEntity`, populating it with a `Mesh` derived from the primitive's data, and attaching a `MeshRendererBehaviour` configured with a `LitMaterial` using a white texture from `BuiltinTextures`.
- **Side Effects:** The `createPrimitiveEntity` function performs asynchronous operations (`await Resources.for(gl).getTexture(...)`) which interact with the rendering context (`gl`) to load resources.
- **Error Handling:** No explicit error handling (try/catch blocks) is present in the provided code.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `Math` (built-in JavaScript object).
- **Internal:** [omega-game-engine](/omega-game-engine.md) (Imports: `CubePrimitive`, `BuiltinTextures`, `Resources`, `LitMaterial`, `LitShader`, `Mesh`, `MeshData`, `MeshRendererBehaviour`, `PlanePrimitive`, `QuadPrimitive`, `SceneEntity`, `SpherePrimitive`, `LathePrimitive`).
- **Internal:** `./procedural-primitives` (Imports: `CylinderPrimitive`, `TorusPrimitive`).