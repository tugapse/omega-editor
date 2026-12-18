# PrimitiveFactory (`src/editor/scene/entities/primitive-factory.ts`)

This file defines a catalog of predefined geometric primitives and provides a factory method to instantiate scene entities using these shapes.

## Look here to
- How do I add a new standard shape (like a pyramid) to the editor's "+" menu?
- Where is the list of all available primitives defined for scene creation?
- How is a scene entity created from a primitive definition using the factory?
- What are the specific parameters used when creating a capsule or cone primitive?

## Not here
- The definition of the base shapes like `CubePrimitive` or `SpherePrimitive` (they are imported from `omega-game-engine`).
- The implementation details of texture loading or material creation (handled by `Resources` and `LitMaterial`).
- The translation strings used for primitive names and descriptions (managed by `i18n/i18n.md`).

## How it works
### Defining available primitives
1. The `PRIMITIVES` array holds all available shapes, each conforming to `PrimitiveDefinition`.
2. Each entry in `PRIMITIVES` uses `tr()` from `scoped('editor.scene.primitive_factory')` to resolve localized names and descriptions.
3. The `meshData` property is a function that, when called, returns the specific `MeshData` for that primitive (e.g., `new CubePrimitive()`).

### Creating a SceneEntity from a Primitive
1. The `PrimitiveFactory.create` method is called with a `WebGL2RenderingContext`, a `PrimitiveDefinition`, and an `entityName`.
2. `SceneEntity.instanciate(entityName)` creates the base entity.
3. A `Mesh` is created, and its `meshData` is populated by executing `primitive.meshData()`.
4. A `LitMaterial` is instantiated, and its `mainTex` is set by asynchronously fetching the white texture from `Resources.for(gl).getTexture(BuiltinTextures.white)`.
5. A `MeshRendererBehaviour` is created, configured with the `mesh` and a `LitShader` derived from the material.
6. The renderer behaviour is added to the entity, and the resulting `SceneEntity` is returned.

## Changing it
### Adding a new standard primitive shape
1. Implement the new primitive shape (e.g., `PyramidPrimitive`) and ensure it conforms to the expected mesh data structure.
2. Add a new object to the `PRIMITIVES` array, providing its localized name/description via `tr()` and setting its `meshData` to return an instance of the new primitive.
3. Ensure the necessary translation keys are available in the localization system referenced by `i18n/i18n.md`.

### Modifying the default material for created primitives
1. Modify the `PrimitiveFactory.create` method.
2. Change the line setting `material.mainTex` to load a different texture or use a different material type instead of `BuiltinTextures.white`.

## Contracts & pitfalls
- The `meshData` function within `PrimitiveDefinition` must return a valid `MeshData` object that the engine can process.
- `PrimitiveFactory.create` relies on the provided `WebGL2RenderingContext` (`gl`) being valid for texture resource fetching.
- The `capsuleProfile` function assumes the input `steps` parameter (if used) is non-negative for correct loop iteration.
- The `PRIMITIVES` array relies on the existence of specific translation keys within the scope defined by `scoped('editor.scene.primitive_factory')`.

## Configuration
No configuration.
