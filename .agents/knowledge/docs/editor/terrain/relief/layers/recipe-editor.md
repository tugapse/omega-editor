# RecipeEditor (`src/editor/terrain/relief/layers/recipe-editor.ts`)

This file provides static methods within the `RecipeEditor` class to create, modify, and manipulate `ReliefRecipe` objects immutably, ensuring that operations return new recipe states.

## Look here to
- How do I create a completely empty `ReliefRecipe`?
- What is the process for adding a new `ReliefLayer` on top of an existing recipe?
- How can I move a layer up or down in the layer stack?
- Where do I find the method to change the properties of an existing layer?
- How do I add a new shape of a specific `ShapeKind` to a layer?
- Which method should I use to get a unique, unused name for a painted map?

## Not here
- The definition of `ReliefRecipe`, `ReliefLayer`, `LayerShape`, or `ShapeKind` itself (see `./layer-types`).
- The specific implementation details of `LayerParts.id()` or `LayerParts.shape()` (see `./layer-parts`).
- The default relief options used when creating a new layer (see `../relief-options`).

## How it works
### Creating an empty recipe
1. Call `RecipeEditor.empty()` to return a `ReliefRecipe` with an empty `layers` array.

### Creating a new layer
1. Call `RecipeEditor.newLayer(name, first)` to generate a `ReliefLayer` with default settings, including a random seed and a default shape based on the `first` flag.

### Adding a layer
1. Call `RecipeEditor.addLayer(r, layer)` to create a new recipe by appending the provided `layer` to the `layers` array of recipe `r`.

### Removing a layer
1. Call `RecipeEditor.removeLayer(r, index)` to create a new recipe excluding the layer at the specified `index` from recipe `r`.

### Moving a layer
1. Call `RecipeEditor.moveLayer(r, index, by)`: It checks if the target index (`to`) is within bounds; if valid, it splices the layer out and splices it into the new position, returning the new recipe.

### Duplicating a layer
1. Call `RecipeEditor.duplicateLayer(r, index, suffix)`: It clones the layer at `index`, generates a new unique ID, appends the `suffix` to the name, and inserts the copy immediately after the original layer.

### Updating a layer's fields
1. Call `RecipeEditor.updateLayer(r, index, change)`: It maps over the layers, applying the `change` partial object to the layer at `index` if it exists, otherwise returning the original recipe `r`.

### Adding a shape to a layer
1. Call `RecipeEditor.addShape(r, index, kind, paintedBlob)`: It first calls `RecipeEditor.updateLayer` to append a new shape (generated using `LayerParts.shape`) to the layer at `index`.

### Removing a shape from a layer
1. Call `RecipeEditor.removeShape(r, index, shape)`: It calls `RecipeEditor.updateLayer` to filter out the shape at the specified `shape` index within the layer at `index`.

### Updating a shape's fields
1. Call `RecipeEditor.updateShape(r, index, shape, change)`: It maps over the shapes within the layer at `index`, applying the `change` partial object to the target shape while ensuring the original `kind` is preserved.

### Finding a free painted name
1. Call `RecipeEditor.freePaintedName(r)`: It collects all existing painted blob names from all shapes across all layers, then iterates starting from "painted" to find the first name not present in the used set.

## Changing it
### Modifying layer creation defaults
1. Update `RecipeEditor.newLayer` to use different initial values for `relief` or `shapes`.
2. Ensure that any consumer expecting the default random seed behavior is updated or that the new default is documented.

### Changing layer stacking logic
1. Modify `RecipeEditor.moveLayer` to implement different movement constraints or behaviors (e.g., allowing wrapping around the stack).
2. Test against the boundary checks (`index < 0 || index >= r.layers.length || to < 0 || to >= r.layers.length`).

### Altering shape addition behavior
1. Change `RecipeEditor.addShape` to enforce a specific `paintedBlob` name instead of using the default or accepting one.
2. If the logic for generating the random shape parameters needs adjustment, modify the call to `LayerParts.shape`.

## Contracts & pitfalls
- All methods return a new `ReliefRecipe` instance; mutation of input recipes (`r`) is forbidden.
- `RecipeEditor.removeLayer` and `RecipeEditor.moveLayer` rely on the `index` being valid for the current state of `r.layers`.
- `RecipeEditor.updateLayer` and `RecipeEditor.updateShape` return the original recipe `r` if the specified `index` or `shape` does not exist within the recipe structure.
- `RecipeEditor.freePaintedName` assumes that the `kind` property for painted shapes is exactly `'painted'` when collecting used names.

## Configuration
No configuration.
