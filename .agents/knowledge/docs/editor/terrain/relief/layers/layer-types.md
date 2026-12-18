# Relief Layer Types (`src/editor/terrain/relief/layers/layer-types.ts`)

This file defines the data structures and types used to describe terrain relief recipes, which are stacks of layers that build terrain height from a base.

## Look here to
- What are the different ways a layer can interact with the ground created by previous layers?
- How do I define a shape that covers the entire terrain based on height?
- What are the specific parameters for defining a band shape along an edge?
- How is a wobbly outline shape (BlobShape) parameterized?
- What is the structure of a complete `ReliefRecipe` document?

## Not here
- The specific settings for relief options are defined in `../relief-options`.
- The definition of a height band is in `./height-band`.

## How it works
### Defining Layer Interaction
1. A `LayerBlend` type dictates how a layer modifies the existing ground: it can 'replace' the height, 'add' to it, 'raise' it (max), 'carve' it (min), or use 'add' logic.

### Defining a Relief Recipe
1. A `ReliefRecipe` is composed of an array of `ReliefLayer` objects.
2. Each `ReliefLayer` contains a `relief` (from `ReliefSettings`), a `blend` type, a `strength` (0-1), and an array of `shapes` (`LayerShape[]`) that define where it acts.
3. The system uses `LayerShape` (which can be `WholeShape`, `BandShape`, `BlobShape`, `PathShape`, or `PaintedShape`) to determine the effect of the layer.

## Changing it
### Adding a new shape type to a relief recipe
1. Define a new interface implementing `LayerShape` (e.g., `NewShapeShape`).
2. Update `LayerShape` to include the new type.
3. Update `ShapeKind` to include the new kind string.
4. Ensure any consuming logic (not defined here) is updated to handle the new `kind`.

## Contracts & pitfalls
- Positions and lengths within shapes (`BandShape`, `BlobShape`, `PathShape`) are relative to the terrain area (0 to 1).
- `LayerBlend` dictates the mathematical operation applied; using 'raise' or 'carve' requires understanding the max/min behavior relative to the ground.
- `strength` (0-1) controls the overall influence of the layer's shapes.
- The `RELIEF_FORMAT_ID` must match the version expected by asset loading logic.

## Configuration
No configuration.
