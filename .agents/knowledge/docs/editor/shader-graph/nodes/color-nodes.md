# Color Nodes (`src/editor/shader-graph/nodes/color-nodes.ts`)

This file defines various color manipulation nodes for the shader graph, including blending, color space conversions (RGB to HSV and back), and image processing effects like posterization and dithering.

## Look here to
- Implement a new color transformation node (e.g., gamma correction).
- Modify the blending logic for the `color.blend` node.
- Change the default behavior or inputs for the `node.color_posterize` node.
- Adjust the GLSL implementation for color space conversions (`sgToHsv` or `sgFromHsv`).
- Add a new color effect node, like saturation adjustment, to the `COLOR_NODES` export.

## Not here
- The definition of a generic node structure: found in `./node-definition`.
- The specific GLSL functions used: defined inline within this file, but their usage is governed by the `emit` logic.
- The overall registry of all available nodes: this file exports `COLOR_NODES`, which should be registered elsewhere.

## How it works
### Defining Color Blend Node
1. The `BLEND` node is instantiated, taking `base` (vec3), `blend` (vec3), and `opacity` (float) inputs.
2. The `mode_blend` setting determines which function from `BLENDS` is used.
3. The `emit` function calculates the output using `mix(a, mode(a, b), clamp(opacity, 0.0, 1.0))`.

### Creating HSV Conversion Nodes
1. The generic `hsv` function is used to create specific nodes like `color.hue`, `color.rgb_to_hsv`, and `color.hsv_to_rgb`.
2. For `color.rgb_to_hsv`, the `emit` function declares `HSV_GLSL` and returns the result of `sgToHsv` applied to the input color.
3. For `color.hsv_to_rgb`, the `emit` function declares `HSV_GLSL` and returns the result of `sgFromHsv` applied to the input HSV value.

### Processing Nodes (Saturation, Contrast, Posterize, Dither)
1. Nodes like `SATURATION` and `CONTRAST` use the `emit` function to apply mathematical operations (e.g., dot product, linear scaling) on the input color, often utilizing a constant like `GRAY`.
2. `POSTERIZE` calculates a scaling factor `n` based on the `steps` input before applying the floor function to quantize the input value.
3. `DITHER` declares `DITHER_GLSL` and returns the result of the `sgDither` function, which relies on `gl_FragCoord.xy` for pixel-specific thresholds.

## Changing it
### Adding a new color effect node
1. Define the new node structure (e.g., `NEW_NODE`) following the pattern of `CONTRAST` or `SATURATION`, specifying its inputs, outputs, and `labelKey`.
2. Implement the transformation logic within the `emit` function, ensuring it correctly uses `ctx.input()` for inputs.
3. Add the new node definition to the `COLOR_NODES` export array.

### Modifying Blend Modes
1. Update the `BLENDS` record by adding a new key/value pair defining the desired GLSL operation between two inputs (`a` and `b`).
2. Update the `options` array within the `BLEND` node definition to expose the new mode via the `setting.blend_mode` selector.

## Contracts & pitfalls
- The `BLEND` node relies on the `BLENDS` map correctly containing the string representation of the blend function for the `emit` logic to succeed.
- `DITHER` node is marked `pixelOnly: true`, implying its execution context is restricted to fragment shader operations.
- `POSTERIZE` relies on the input `steps` being at least 2.0, as the calculation uses `max(floor(${ctx.input('steps')}), 2.0) - 1.0`.
- The `hsv` helper function assumes the input port (`input`) and output port (`output`) are correctly defined for the specific transformation being created.

## Configuration
No configuration.
