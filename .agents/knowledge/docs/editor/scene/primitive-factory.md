# PrimitiveFactory (`src/editor/scene/primitive-factory.ts`)

This file defines a catalog of predefined geometric primitives available for instantiation in the editor scene, along with the logic to construct a complete `SceneEntity` from a chosen primitive definition.

## Look here to
- find the list of all available primitives (Cube, Sphere, Torus, etc.) for the scene "+" menu
- implement a new custom primitive shape by extending the `PRIMITIVES` array
- understand how `createPrimitiveEntity` assembles a scene object from a primitive definition
- modify the default parameters used when creating specific primitives like `PlanePrimitive` or `LathePrimitive`

## Not here
- The definition of the underlying geometric shapes themselves (e.g., `CubePrimitive`, `SpherePrimitive`) are imported from `omega-game-engine`.
- The mechanism for translating primitive names into display text is handled by the internationalization system ([i18n/i18n.md](/i18n/i18n.md)).
- The core scene entity management logic is handled by `SceneEntity` from `omega-game-engine`.

## How it works
### Creating a Primitive Definition
1. The `PRIMITIVES` array is initialized, containing objects conforming to `PrimitiveDefinition`.
2. Each entry specifies a name (retrieved via `tr` from `i18n`), a description, and a `meshData` function that returns a concrete `MeshData` instance (e.g., `new CubePrimitive()`).

### Creating a Scene Entity from a Primitive
1. `createPrimitiveEntity` is called with a `WebGL2RenderingContext`, a `PrimitiveDefinition`, and an `entityName`.
2. A new `SceneEntity` is instantiated using `SceneEntity.instanciate(entityName)`.
3. A `Mesh` object is created, and its `meshData` property is set by executing the primitive's `meshData()` function.
4. A `LitMaterial` is created, and its `mainTex` is set by asynchronously fetching the white texture via `Resources.for(gl).getTexture(BuiltinTextures.white)`.
5. A `MeshRendererBehaviour` is created, configured with the `mesh` and a new `LitShader` (which uses the material).
6. The `renderer` behaviour is added to the `entity`, and the fully configured `entity` is returned.

## Changing it
### Adding a new primitive type
1. Create the necessary primitive class (e.g., `NewPrimitive`) and ensure it conforms to the expected geometry structure.
2. Add a new object to the `PRIMITIVES` array, providing its name (using `tr`), description, and a `meshData` function that returns `new NewPrimitive()`.
3. If the primitive requires specific parameters (like `PlanePrimitive(10)`), ensure the necessary factory function or default parameters are defined.

### Modifying the default material for new primitives
1. Modify the `createPrimitiveEntity` function.
2. Change the line `material.mainTex = await Resources.for(gl).getTexture(BuiltinTextures.white);` to load a different texture resource.

## Contracts & pitfalls
- The `meshData` function within `PrimitiveDefinition` must return a valid `MeshData` object that `Mesh` can consume.
- `createPrimitiveEntity` relies on the availability of `BuiltinTextures.white` within the `Resources` system.
- The `LathePrimitive` constructors expect specific array structures for profiles (e.g., `[[0, 1], [1, -1], [0, -1]]`). Incorrect profile shapes will result in rendering errors.
- The `capsuleProfile` helper function assumes a standard geometric setup for its profile generation.

## Configuration
No configuration.
