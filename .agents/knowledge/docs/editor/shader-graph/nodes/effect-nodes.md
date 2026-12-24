# Effect Nodes (`src/editor/shader-graph/nodes/effect-nodes.ts`)

This file defines several pre-built, ready-made shader effect nodes (Fresnel, Noise, Tiling, Panner, Gradient) used within the shader graph system.

## Look here to
- Define a new built-in effect node type for the shader graph
- Modify the GLSL implementation of the noise function
- Change the default parameters for the Fresnel effect node
- Adjust the blending modes or gradient stops for the `GRADIENT` node
- Implement a new UV manipulation effect node

## Not here
- The definition of a generic node structure: `NodeDef` (from `./node-definition`).
- The structure of gradient definitions: `DEFAULT_GRADIENT` and `gradientStops` (from `../model/gradient`).
- How literal values are represented: `floatLiteral` and `literal` (from `../model/port-types`).

## How it works
### Defining Effect Nodes
1. The file defines several constant `NodeDef` objects: `FRESNEL`, `NOISE`, `TILING`, `PANNER`, and `GRADIENT`.
2. Each node definition specifies its `type`, `category`, input/output ports, and an `emit` function.
3. The `emit` function contains the logic to generate the shader code snippet for that specific effect.
4. The final export, `EFFECT_NODES`, is an array containing all these defined node structures.

### Gradient Calculation Flow
1. The `GRADIENT` node receives a float input `t`.
2. The `emit` function retrieves the configured gradient stops via `ctx.setting('stops')`.
3. It calculates the necessary stops using `gradientStops()`.
4. It initializes the output color (`color`) using the first stop's color.
5. It iterates through subsequent stops, calculating a mixing factor `k` based on whether `blend` is set to 'steps' or 'linear'.
6. It updates the output color iteratively using `ctx.line()` with `mix()` operations.

## Changing it
### Adding a new UV manipulation node
1. Define a new constant object following the structure of `TILING` or `PANNER`, ensuring it has `type`, `category`, inputs, outputs, and an `emit` function.
2. Implement the desired shader logic within the `emit` function, using `ctx.input()` to access upstream values.
3. Add the new node definition to the `EFFECT_NODES` array export.

### Modifying the Noise GLSL implementation
1. Locate the `NOISE_GLSL` constant string at the top of the file.
2. Edit the GLSL code within this string to change the hash function or noise calculation.
3. Ensure the `NOISE` node's `emit` function correctly calls the modified noise function.

## Contracts & pitfalls
- The `GRADIENT` node relies on `ctx.setting('stops')` being either an array or defaulting to `DEFAULT_GRADIENT` when accessed.
- The `GRADIENT` node's blending logic assumes `Math.max(b.at - a.at, 1e-5)` will not result in division by zero when calculating the linear interpolation factor `k`.
- Input ports for `NOISE` and `TILING` implicitly expect `i.uv` to be available in the context.
- The `FRESNEL` node expects `i.normal` and `i.viewDir` to be available in the context for its calculation.

## Configuration
No configuration.
