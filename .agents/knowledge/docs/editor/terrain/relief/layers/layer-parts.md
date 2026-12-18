# LayerParts (`editor/terrain/relief/layers/layer-parts.ts`)

This class provides static factory methods for generating unique identifiers and predefined initial shapes used within relief recipes.

## Look here to
- How to generate a new, short random ID for a relief layer.
- What the default parameters are for creating a 'band', 'blob', or 'path' shape.
- Where to find the initial configuration for a 'painted' shape.

## Not here
- The definition of `LayerShape` or `ShapeKind`: found in [./layer-types.md](/editor/terrain/relief/layers/layer-types.md).

## How it works
### Generating a Layer ID
1. Call `LayerParts.id()` to generate a random string ID suitable for a layer.

### Creating a Shape
1. Call `LayerParts.shape(kind, seed, paintedBlob)` to create a `LayerShape` based on the provided `kind`.
2. A `switch` statement determines the specific shape structure:
    - If `kind` is 'whole', returns a shape containing only the `kind`.
    - If `kind` is 'band', returns a shape with fixed parameters like `full: 0.15`, `reach: 0.4`, and uses the provided `seed`.
    - If `kind` is 'blob', returns a shape centered at (0.5, 0.5) with fixed parameters like `radius: 0.12` and `roughness: 0.25`.
    - If `kind` is 'path', returns a shape with a fixed set of `points` and `width: 0.012`.
    - If `kind` is 'painted', returns a shape specifying the `size` and the `blob` name.

## Changing it
### Modifying default 'band' shape parameters
1. Locate the `case 'band'` within `LayerParts.shape`.
2. Adjust the hardcoded values for `full`, `reach`, `wobble`, or `wobbleScale` to change the default band characteristics.

### Changing the default 'blob' shape center or size
1. Locate the `case 'blob'` within `LayerParts.shape`.
2. Modify the initial `x`, `z`, or `radius` values to shift or resize the default blob shape.

## Contracts & pitfalls
- The `LayerParts.id()` method relies on `Math.random()` and produces a short, non-guaranteed unique string.
- The `LayerParts.shape` method uses hardcoded default values for most shape kinds; changing these alters the baseline behavior for all recipes using these defaults.

## Configuration
No configuration.
