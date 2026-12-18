# ValleyRecipe (`src/editor/terrain/relief/layers/valley-recipe.ts`)

This file defines the static recipe structure for generating a "River valley" terrain profile by composing multiple relief layers.

## Look here to
- How to modify the specific parameters (seed, scale, amplitude, etc.) for the 'floor' or 'range' layers.
- Where to adjust the specific blend shapes (like 'band' or 'path') applied to the 'range' layer.
- How to change the base geometry definitions for features like the 'mesa' or 'knoll' layers.
- How to alter the river path definition in the 'river' layer.

## Not here
- The definition of `ReliefSettings` or `BlobShape`: these are imported from `../relief-options`.
- The definition of `ReliefRecipe` or `ReliefLayer`: these are imported from `./layer-types`.

## How it works
### Creating the River Valley Recipe
1. `ValleyRecipe.create(name)` is called to instantiate the recipe.
2. It initializes a global counter `next` to 0.
3. It constructs and returns a `ReliefRecipe` object containing an array of eight defined layers.
4. Each layer is created by calling `ValleyRecipe.layer()`, which uses `ValleyRecipe.relief()` to wrap `ReliefSettings` and accepts an array of `LayerShape`s.
5. The layers are constructed in a specific order: 'floor', 'range', 'ridge', 'mesa', 'bluff', 'knoll', 'rocks', and 'river'.
6. The 'river' layer is explicitly set to blend type 'carve'.

### Defining Layer Components
1. `ValleyRecipe.relief(r)` wraps provided settings into `ReliefSettings`, ensuring `island` is set to 0.
2. `ValleyRecipe.blob(...)` constructs a `BlobShape` object using provided coordinates and parameters.
3. `ValleyRecipe.layer(name, r, shapes, blend)` constructs a `ReliefLayer`, assigning it a unique ID based on the incrementing `next` counter.

## Changing it
### Adjusting the 'range' layer mountains
1. Modify the parameters passed to `ValleyRecipe.relief()` when defining the 'range' layer in `ValleyRecipe.create()`.
2. Adjust the specific `band` shapes within the 'range' layer's shape array to change how the mountain band is distributed (e.g., changing `full`, `reach`, or `seed`).

### Modifying the river path
1. Locate the 'river' layer definition within `ValleyRecipe.create()`.
2. Edit the `points` array inside the 'path' shape to redefine the coordinates of the river flow.
3. Adjust `width` or `wobble` within the 'path' shape to change the river's appearance.

### Changing the base geometry of a feature
1. Identify the desired feature (e.g., 'mesa') in `ValleyRecipe.create()`.
2. Modify the parameters passed to `ValleyRecipe.blob()` within that layer's shape array to change its size or position.
3. If changing the blending behavior, modify the blend type argument in `ValleyRecipe.layer()` call for that layer.

## Contracts & pitfalls
- The `next` counter is a global mutable state (`let next = 0;`) and must be managed if multiple recipe instances are created concurrently or if state persistence is required across calls.
- The `ValleyPart` type dictates the expected names for the layers; changing this requires updating all references in `ValleyRecipe.create()`.
- The 'river' layer uses 'carve' blending, which implies it subtracts from the terrain, unlike the 'raise' blending used by 'mesa', 'bluff', and 'knoll'.
- The `ValleyRecipe.create` function defaults the layer name mapping to use the `ValleyPart` name directly; overriding this requires providing a custom mapping function.

## Configuration
No configuration.
