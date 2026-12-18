# Relief Layers Specification (`src/editor/terrain/relief/layers/relief-layers.spec.ts`)

This file contains unit tests defining the expected behavior and contracts for relief layer shapes, layer composition logic, recipe document serialization, and recipe editing operations.

## Look here to
- Verify how `ShapeWeights` functions for different shape kinds like 'band', 'blob', 'path', and 'painted'.
- Check the blending logic implemented in `LayerComposition.blend` for various blend modes ('replace', 'add', 'raise', 'carve').
- Understand the serialization/deserialization process using `RecipeDocument.write` and `RecipeDocument.read`.
- Determine how `RecipeEditor` handles layer manipulation (moving, duplicating, removing) and shape modification.
- Confirm the constraints on height limits when composing layers using `LayerComposition`.

## Not here
- The implementation details of `ShapeWeights` calculation: see `LayerParts` or `ShapeWeights` definitions.
- The structure of the `ReliefRecipe` or `ReliefLayer` objects: see `./layer-types.ts`.
- The logic for reading painted maps from binary data: see `BlobPack` documentation ([editor/assets/documents/blob-pack.md](/editor/assets/documents/blob-pack.md)).

## How it works
### Testing Shape Weights
The tests instantiate `ShapeWeights` with specific parameters for shapes like 'band', 'blob', 'path', and 'painted' to verify that the resulting weight function returns 1 (fully inside/active), 0 (fully outside/inactive), or a value between 0 and 1 (partially active) based on input coordinates and shape properties.

### Testing Layer Composition
1. A `ReliefRecipe` is defined with a sequence of `ReliefLayer` objects.
2. A `LayerComposition` instance is created using the recipe and a defined `area`.
3. `layers.heightAt(x, z)` is called to calculate the resulting terrain height at a specific coordinate, respecting blend modes and height limits.

### Testing Recipe Document Serialization
1. A `ReliefRecipe` is created.
2. `RecipeDocument.write` serializes the recipe, potentially including binary data for painted maps, returning text and optional bytes.
3. `RecipeDocument.read` deserializes the text back into a `RecipeDocument` object, which is then inspected.

### Testing Recipe Editing
1. A base `ReliefRecipe` is initialized.
2. Functions like `RecipeEditor.moveLayer`, `RecipeEditor.duplicateLayer`, `RecipeEditor.removeLayer`, `RecipeEditor.addShape`, and `RecipeEditor.updateShape` are called sequentially on the recipe object to verify state changes.

## Changing it
### Modifying Blend Mode Behavior
1. Locate `LayerComposition.blend` within the relevant source file (not this spec file).
2. Update the logic for the desired blend mode (e.g., 'add', 'carve').
3. Update the corresponding test case in this file to reflect the new expected outcome.

### Changing Shape Weight Definitions
1. Modify the parameters passed to `ShapeWeights.of` when testing a specific shape (e.g., changing `edge: 'far'` to `edge: 'near'`).
2. Update the expected return values (`expect(...).toBe(...)`) in the relevant `it` block to match the new shape behavior.

## Contracts & pitfalls
- `ShapeWeights.strongest` assumes that if multiple shapes overlap, the one yielding the highest weight value is chosen.
- `LayerComposition` respects height limits (`heights` property) by capping the resulting height, even if other shapes in the layer would otherwise exceed that limit.
- `RecipeDocument.read` performs data repair: unknown or malformed fields are defaulted (e.g., `name: 7` becomes 'Layer 1', `amplitude: 'x'` defaults to `RELIEF_DEFAULT.amplitude`).
- `RecipeEditor.freePaintedName` guarantees uniqueness by appending suffixes (e.g., 'painted-2').

## Configuration
No configuration.
