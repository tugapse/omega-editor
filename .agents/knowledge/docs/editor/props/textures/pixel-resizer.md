# PixelResizer (`editor/props/textures/pixel-resizer.ts`)

This file provides static methods for scaling pixel data up or down using averaging (halving) and bilinear interpolation.

## Look here to
- How to scale a `TexturePixels` object to a specific `width` and `height`?
- What is the process for downscaling a texture to prevent artifacts?
- Where is the bilinear interpolation logic implemented for texture resizing?
- How can I modify the averaging factor (`fx`, `fy`) during the halving process?

## Not here
- The definition of `TexturePixels`: this is imported from [./texture-noise](/editor/props/textures/texture-noise.md).
- The specific implementation of pixel data manipulation: this is handled within the methods themselves.

## How it works
### Scaling via `fit`
1. Start with the source `TexturePixels` (`src`).
2. Loop: While the current texture's dimensions are more than twice the target dimensions (`width * 2` or `height * 2`), call `PixelResizer.halve` to reduce the size. The reduction factor (2 or 1) is determined by checking if the current dimension exceeds twice the target dimension and if the dimension is greater than 1.
3. Once the size is sufficiently small, call `PixelResizer.bilinear` to perform the final scaling to the exact target `width` and `height`.

### Halving via `halve`
1. Calculate the new dimensions (`width`, `height`) by flooring the source dimensions divided by the factors `fx` and `fy`.
2. Initialize a new `Uint8ClampedArray` for the output pixels.
3. Iterate over every pixel in the output grid (`y`, `x`).
4. For each output pixel, iterate over the corresponding block in the source texture (`fx` by `fy`).
5. Sum the color channels (R, G, B, A) from the source block and divide by the total number of texels (`n = fx * fy`) to get the averaged color for the output pixel.
6. Return the new `TexturePixels` object.

### Bilinear Interpolation via `bilinear`
1. Check if the source size matches the target size; if so, return the source immediately.
2. Calculate scaling factors `sx` and `sy` (source dimension / target dimension).
3. Iterate over every pixel in the target grid (`y`, `x`).
4. Calculate the precise floating-point coordinates (`fy`, `fx`) in the source texture corresponding to the target pixel, clamping them between 0 and the source dimension minus 1.
5. Determine the surrounding integer coordinates (`y0`, `y1`, `x0`, `x1`) and the fractional parts (`ty`, `tx`).
6. Calculate the color value for the target pixel by performing weighted averaging across the four surrounding source pixels (a, b, c, d) using the fractional parts (`tx` and `ty`) as weights.
7. Return the new `TexturePixels` object containing the interpolated data.

## Changing it
### Adjusting the initial downscaling threshold
1. Modify the condition in `PixelResizer.fit` that checks `at.width >= width * 2 || at.height >= height * 2`.
2. If changing this threshold, ensure that the resulting texture size is still appropriate for the subsequent `bilinear` call.

### Changing the averaging block size in `halve`
1. Modify the input parameters `fx` and `fy` passed to `PixelResizer.halve` within `PixelResizer.fit`.
2. If changing the averaging logic, verify that the resulting texture quality is acceptable for the intended use case.

## Contracts & pitfalls
- `PixelResizer.fit` relies on the assumption that if the size is "right already," the source texture is suitable for direct use without interpolation.
- `PixelResizer.halve` assumes `fx` and `fy` are positive integers; division by zero is prevented by the logic in `PixelResizer.fit` (checking for `> 1`).
- `PixelResizer.bilinear` clamps coordinates (`fx`, `fy`) to `[0, dimension - 1]`, which prevents out-of-bounds errors but might introduce slight boundary artifacts if the target size is extremely small relative to the source.

## Configuration
No configuration.
