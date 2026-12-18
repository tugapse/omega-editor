# TextureNoise (`src/editor/props/textures/texture-noise.ts`)

This file provides static methods for generating tiled noise patterns, including basic hashing, tiling, and fractal Brownian Motion (FBM) noise, and defines the `TexturePixels` structure for holding texture data.

## Look here to
- How to generate a noise value at specific coordinates using `TextureNoise.hash`?
- How to implement tiled noise for a texture using `TextureNoise.tile`?
- How to combine multiple noise layers to create fractal noise using `TextureNoise.fbm`?
- What is the structure of the `TexturePixels` object used for texture data?

## Not here
- Logic for applying the generated noise to actual pixel colors is not present here.
- Configuration for noise parameters (like seed or period) is not defined in this file.

## How it works
### Generating a single hash value
1. Call `TextureNoise.hash(x, y, seed)` with coordinates and a seed.
2. The function calculates an integer hash using weighted sums of inputs.
3. The hash is processed through bitwise operations (`Math.imul`, XOR, right shifts) to mix the bits.
4. The final integer hash is normalized to a float between 0 and 1 by dividing by 4294967295.

### Generating tiled noise
1. Call `TextureNoise.tile(u, v, period, seed)` to get the noise value at normalized coordinates (u, v).
2. The input coordinates are scaled by `period` to get integer grid coordinates (`x`, `y`).
3. The fractional parts of `x` and `y` are smoothed using `TextureNoise.smooth`.
4. Four corner hashes (`a`, `b`, `c`, `d`) are calculated using `TextureNoise.hash` based on the grid coordinates and seed.
5. The final value is calculated using bilinear interpolation based on the corner hashes and the smoothed fractional parts.

### Generating fractal noise (FBM)
1. Call `TextureNoise.fbm(u, v, period, octaves, seed)`.
2. Initialize `sum` to 0, `amp` to 0.5, `total` to 0, and `p` (period) to the input `period`.
3. Loop from `o = 0` to `octaves - 1`:
    a. Calculate noise using `TextureNoise.tile(u, v, p, seed + o * 31)` and add it scaled by `amp` to `sum`.
    b. Update `total` by adding `amp`.
    c. Halve `amp` (`amp *= 0.5`).
    d. Double the period (`p *= 2`).
4. Return `sum / total`.

## Changing it
### Adjusting the smoothing function
1. Modify the implementation of `TextureNoise.smooth(t)` within `src/editor/props/textures/texture-noise.ts`.
2. Ensure that any calling code relying on the specific cubic interpolation behavior remains compatible.

### Changing the FBM aggregation method
1. Modify the loop logic within `TextureNoise.fbm` in `src/editor/props/textures/texture-noise.ts`.
2. If changing how `amp` or `p` evolves, verify that the final division by `total` correctly normalizes the output to 0..1.

## Contracts & pitfalls
- `TextureNoise.hash` relies on standard 32-bit integer arithmetic; inputs outside standard number ranges may yield unexpected results.
- `TextureNoise.tile` assumes that the input `period` is a positive integer defining the tiling boundary.
- `TextureNoise.fbm` assumes that the initial `amp` of 0.5 and the subsequent halving (`amp *= 0.5`) correctly balance the summation across the specified number of `octaves`.
- The `TexturePixels` interface requires `pixels` to be a `Uint8ClampedArray` of size `width * height * 4`.

## Configuration
No configuration.
