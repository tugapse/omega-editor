# ShapeWeights (`src/editor/terrain/relief/layers/shape-weights.ts`)

This file defines the mathematical functions (weights) that determine the influence of various geometric shapes on terrain height at any given relative point.

## Look here to
- How to calculate the influence weight for a specific shape kind (whole, band, blob, path, painted).
- Where to find the function that combines multiple shapes by taking the maximum influence (`strongest`).
- How to calculate the distance from a point to a terrain edge (`edgeFrame`).
- How to implement a custom weight function for a new shape type.

## Not here
- The definition of shape types themselves (e.g., `BandShape`, `BlobShape`): defined in [editor/terrain/relief/layers/layer-types.ts](/editor/terrain/relief/layers/layer-types.md).
- The noise generation logic: handled by [editor/terrain/relief/layers/shape-noise.ts](/editor/terrain/relief/layers/shape-noise.ts).
- Height band calculation: handled by [editor/terrain/relief/layers/height-band.ts](/editor/terrain/relief/layers/height-band.ts).

## How it works
### Calculating a single shape's weight
1. Call `ShapeWeights.of(shape, blobs, frame)` to get a `Weight` function based on the `shape.kind`.
2. If `shape.kind` is 'whole', the function uses `HeightBands.weight` if heights are present, otherwise it returns a constant 1 function.
3. If `shape.kind` is 'band', it calls the private `ShapeWeights.band` method, which calculates distance to the edge using `ShapeWeights.edgeFrame` and applies noise/smoothing based on `s.wobble`.
4. If `shape.kind` is 'blob', it calls the private `ShapeWeights.blob` method, which calculates distance from a rotated center point using noise for radius variation.
5. If `shape.kind` is 'path', it calls the private `ShapeWeights.path` method, iterating over segments and using `ShapeWeights.segmentDistance` to find the minimum distance.
6. If `shape.kind` is 'painted', it calls the private `ShapeWeights.painted` method, sampling values from the provided `blobs` array using bilinear interpolation.

### Combining multiple shapes
1. Call `ShapeWeights.strongest(shapes, blobs, frame)` to generate a composite `Weight` function.
2. If no shapes are provided, it returns a function that always returns 0.
3. If one shape is provided, it returns the weight function of that single shape.
4. If multiple shapes exist, it iterates through the generated weight functions, tracking the maximum weight found so far (`w = Math.max(w, f(u, v, ground))`), and returns 1 immediately if the maximum reaches 1.

## Changing it
### Modifying how 'band' shapes calculate influence
1. Modify the private `ShapeWeights.band` method.
2. Adjust the logic involving `ShapeNoise.fbm` or `ShapeNoise.smoothstep` to change how wobble or reach affects the weight.
3. Ensure that the `s.wobble` and `s.fade` parameters are correctly utilized in the calculation.

### Implementing a new shape kind (e.g., 'circle')
1. Add a new case to the `switch` statement inside `ShapeWeights.of`.
2. Implement a new private static method (e.g., `ShapeWeights.circle(shape, frame)`) that returns a `Weight` function.
3. Ensure the new shape type is defined in [editor/terrain/relief/layers/layer-types.ts](/editor/terrain/relief/layers/layer-types.md).

## Contracts & pitfalls
- The `Weight` function is defined to be pure and deterministic; the same inputs must yield the same output.
- The `ShapeFrame` dictates that shape lengths are fractions of the terrain's larger side (`sx` and `sz`).
- The `painted` shape relies on the `blobs` array being correctly sized (`map.length >= s.size * s.size`) and the `s.size` being at least 2.
- The `strongest` function guarantees that if any shape reaches a weight of 1, the composite weight is 1 immediately.

## Configuration
No configuration.
