# ShapeNoise (`src/editor/terrain/relief/layers/shape-noise.ts`)

This class provides mathematical functions for generating smooth, seeded noise patterns, specifically used for creating wandering outlines in terrain relief layers.

## Look here to
- How to implement multi-octave noise using `fbm`?
- Where is the core seeded hashing logic for noise generation?
- How to use `smoothstep` for interpolation between two points?
- What are the input ranges for `value` noise?

## Not here
- Terrain rendering logic: This file only computes the noise values.
- Configuration for noise parameters: Settings are passed directly as arguments to the noise functions.

## How it works
### Generating Value Noise
1. `ShapeNoise.value(x, z, s)` calculates the noise value by finding the floor coordinates (`i`, `j`) and fractional parts (`fx`, `fz`) of the input coordinates.
2. It retrieves four hashed values (`a`, `b`, `c`, `d`) corresponding to the corners of the cell using `ShapeNoise.hash`.
3. It applies a bilinear interpolation formula using the fractional parts (`u`, `v`) to return a value between -1 and 1.

### Generating Fractal Brownian Motion (FBM)
1. `ShapeNoise.fbm(x, z, s, scale)` calculates the noise by summing two octaves of noise.
2. It calls `ShapeNoise.value` twice: once at the original coordinates scaled by `k` (where `k` is derived from `scale`), and a second time at coordinates scaled by `k * 2.1` with a modified seed (`s + 9`).
3. The results are weighted (0.65 and 0.35) and summed.

### Smoothing Interpolation
1. `ShapeNoise.smoothstep(a, b, x)` checks if `a` equals `b`; if so, it returns 0 or 1 based on `x`.
2. Otherwise, it clamps the ratio `(x - a) / (b - a)` between 0 and 1 to get `t`.
3. It returns the smoothed value using the formula $t^2(3 - 2t)$.

## Changing it
### Modifying the FBM Octave Mix
1. Adjust the weights (0.65 and 0.35) in `ShapeNoise.fbm` to change the influence of the first and second noise octaves.
2. If changing the frequency multiplier (2.1), update the corresponding coordinate scaling in `ShapeNoise.fbm`.

### Altering the Hash Function Seed Dependency
1. Modify the constants (127.1, 311.7, 74.7) inside `ShapeNoise.hash` to change how the seed `s` influences the hash output.

## Contracts & pitfalls
- The `value` function assumes inputs `x` and `z` are continuous coordinates, and it relies on `Math.floor` for cell identification.
- `fbm` relies on `scale` being positive; it handles near-zero scales by using `Math.max(scale, 1e-6)` to prevent division by zero.
- `smoothstep` handles the edge case where `a === b` explicitly to prevent division by zero.

## Configuration
No configuration.
