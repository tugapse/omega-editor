# Effect Nodes (`src/editor/shader-graph/nodes/effect-nodes.ts`)

This file defines several pre-built shader effect nodes (Fresnel, Noise, Tiling, Panner, Gradient) used within the shader graph system.

## Look here to
- Implement a new standard visual effect node (e.g., a distortion node).
- Modify the mathematical behavior of the `sgNoise` function used in the `NOISE` node.
- Change the default blending mode or color stops for the `GRADIENT` node.
- Adjust the input requirements or output types for the `FRESNEL` node.
- Change how UV coordinates are manipulated by the `TILING` or `PANNER` nodes.

## Not here
- The definition of a generic node structure: found in [./node-definition](/editor/shader-graph/nodes/node-definition.md).
- The definition of gradient stops and default gradient values: found in [editor/shared/gradient-field/gradient.md](/editor/shared/gradient-field/gradient.md).
- The types for port definitions: found in [../model/port-types](/editor/model/port-types.md).

## How it works
### Defining Effect Nodes
1. The file defines five constant `NodeDef` objects: `FRESNEL`, `NOISE`, `TILING`, `PANNER`, and `GRADIENT`.
2. Each node definition specifies its `type`, `category`, `labelKey`, required `inputs`, and resulting `outputs`.
3. The `emit` function for each node executes the shader logic, using context inputs (`ctx.input(...)`) to construct the GLSL expression for the output.
4. The `GRADIENT` node has a complex `emit` logic that iterates over gradient stops, conditionally generating GLSL mix or step operations based on the `blend` setting.
5. Finally, all defined nodes are exported in the `EFFECT_NODES` array.

### Gradient Calculation Flow
1. The `GRADIENT` node receives an input `t` (float).
2. It retrieves the configured gradient stops via `ctx.setting('stops')`.
3. It calculates the necessary steps based on the `blend` setting ('linear' or 'steps').
4. It initializes the output color using the first stop's color.
5. It loops through subsequent stops, generating GLSL lines (`ctx.line(...)`) to mix the current color with the next stop's color based on the calculated interpolation factor (`k`).

## Changing it
### Adding a new effect node
1. Define a new constant `NodeDef` object following the structure of `FRESNEL`, `NOISE`, etc.
2. Implement the node's specific logic within its `emit` function, utilizing `ctx.input()` for inputs and `ctx.declare()` or `ctx.temp()` for intermediate shader values.
3. Add the new node definition to the `EFFECT_NODES` export array.

### Modifying the Gradient Blending Logic
1. Locate the `GRADIENT` node definition.
2. Change the conditional logic inside the `GRADIENT.emit` function where `k` is calculated, specifically altering the logic for `steps` vs. linear interpolation.
3. If changing the available blend modes, update the `options` array within the `GRADIENT` node definition.

## Contracts & pitfalls
- The `FRESNEL` node assumes `i.normal` and `i.viewDir` are available in the context (`ctx`) for its `emit` function.
- The `NOISE` node relies on the global GLSL function `sgHash` being declared within its context via `ctx.declare('noise', NOISE_GLSL)`.
- The `GRADIENT` node's `emit` function relies on `gradientStops` correctly processing the input stops array, falling back to `DEFAULT_GRADIENT` if the input is not an array.
- The `GRADIENT` node's calculation for `k` uses `Math.max(b.at - a.at, 1e-5)` to prevent division by zero.

## Configuration
No configuration.
