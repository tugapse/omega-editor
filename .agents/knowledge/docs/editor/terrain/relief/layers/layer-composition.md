# LayerComposition (`src/editor/terrain/relief/layers/layer-composition.ts`)

This file manages the composition of terrain relief by stacking and blending multiple visible layers based on a defined recipe.

## Look here to
- determine the final height at a specific world coordinate (x, z) by iterating through layers.
- understand how individual `ReliefLayer`s are converted into a sampleable `ComposedLayer`.
- find the logic for blending the current ground height with a new layer's height based on `LayerBlend`.
- see which layers are included in the final composition based on visibility and strength.

## Not here
- The definition of `ReliefRecipe` or `ReliefLayer` structure ([./layer-types.md](/src/editor/terrain/relief/layers/layer-types.md)).
- The implementation details of `TerrainRelief.heightField` ([omega-game-engine](/omega-game-engine.md)).
- The specific calculation of shape weights using `ShapeWeights.strongest` ([./shape-weights.md](/src/editor/terrain/relief/layers/shape-weights.md)).

## How it works
### Initializing LayerComposition
1. The `LayerComposition` constructor takes a `ReliefRecipe`, `ReliefArea`, and optional `ShapeBlobs`.
2. It initializes an `AreaFrame` using the provided `area`.
3. It filters the `recipe.layers` to include only layers where `visible` is true, `strength` is greater than 0, and `shapes` has elements.
4. It maps the filtered layers using `compose` to create an array of `ComposedLayer`s.

### Calculating Height at a Point
1. The `heightAt(x, z)` method starts with an initial height `h = 0`.
2. It iterates through the `this.layers` array in order.
3. In each iteration, it calculates the weight `w` at the current height `h` using `l.weight(x, z, h)`.
4. If `w > 0`, the height `h` is updated by calling `LayerComposition.blend(h, l.height(x, z), w, l.blend)`.
5. The final accumulated height `h` is returned.

### Blending Two Heights
1. The static `LayerComposition.blend` method is called with the current `ground` height, the `target` layer height, the calculated `weight`, and the `blend` type.
2. It checks if `weight <= 0`; if so, it returns the `ground` unchanged.
3. Based on the `blend` type ('replace', 'add', 'raise', 'carve'), it calculates and returns the new height.

## Changing it
### Modifying Layer Inclusion Criteria
1. Change the filtering logic inside the `LayerComposition` constructor's `map` call.
2. Adjust the conditions (`l.visible`, `l.strength > 0`, `l.shapes.length > 0`) to include or exclude layers based on new criteria.

### Altering Height Calculation Order
1. Modify the iteration logic within `heightAt(x, z)` to change the order in which layers are processed (e.g., reverse the loop).
2. Ensure the dependency on `l.weight(x, z, h)` correctly reflects the intended sequence of ground height updates.

## Contracts & pitfalls
- The `heightAt` method relies on the layers being processed sequentially, as the output height of one layer becomes the input ground height for the next.
- The `blend` function's behavior is strictly dependent on the `LayerBlend` enum values ('replace', 'add', 'raise', 'carve'). Incorrect blending logic will lead to incorrect terrain geometry.
- The `compose` method assumes `ShapeWeights.strongest` returns a function capable of accepting world coordinates and ground height.
- The `heightAt` method assumes that `l.weight(x, z, h)` will return a value such that `w > 0` only when the layer contributes to the height at that point.

## Configuration
No configuration.
