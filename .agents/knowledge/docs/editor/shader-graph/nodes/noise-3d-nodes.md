# Noise 3D Nodes (`src/editor/shader-graph/nodes/noise-3d-nodes.ts`)

This file defines the structure and GLSL code for various 3D noise generation nodes available within the shader graph editor.

## Look here to
- Implement a new 3D noise function variant (e.g., Perlin, Simplex)
- Adjust the default parameters for `effect.layered_noise`
- Modify how the input `position` vector is scaled in the noise calculation
- Change the output types or names for the `effect.cells_3d` node

## Not here
- The definition of `NodeDef` or `PortDef` structures ([./node-definition.md](/src/editor/shader-graph/nodes/node-definition.md)).
- The logic for how the shader graph context (`ctx`) is managed or executed.

## How it works
### Defining Noise Nodes
1. The file defines three specific node configurations: `effect.noise_3d`, `effect.layered_noise`, and `effect.cells_3d`.
2. For each node, the `emit` function is called, which declares necessary GLSL functions (`hash_3`, `noise_3`, `layers_3`, `cells_3`) into the context (`ctx`).
3. The `emit` function then constructs the final shader expression string by calling the appropriate GLSL function, passing in the scaled input values from the node's inputs.

### Calculating Noise (e.g., `effect.noise_3d`)
1. The node receives `position` and `scale` inputs.
2. The `emit` function generates the expression: `sgNoise3(${ctx.input('position')} * ${ctx.input('scale')})`.
3. This expression is returned as the output for the `out` port.

### Calculating Layered Noise (e.g., `effect.layered_noise`)
1. The node receives `position`, `scale`, `layers`, `finer`, and `fainter` inputs.
2. The `emit` function generates the expression: `sgLayers3(${ctx.input('position')} * ${ctx.input('scale')}, ${ctx.input('layers')}, ${ctx.input('finer')}, ${ctx.input('fainter')})`.
3. This expression is returned as the output for the `out` port.

### Calculating Cell Distance (e.g., `effect.cells_3d`)
1. The node receives `position`, `scale`, and `phase` inputs.
2. The `emit` function first computes the result of `sgCells3` into a temporary variable `c` using `ctx.temp`.
3. The function then returns the distance (`c.x`) and cell ID (`c.y`) as separate outputs.

## Changing it
### Modifying the Base Noise Function
1. Locate the `NOISE_GLSL` constant.
2. Edit the body of `sgNoise3` to change the noise algorithm (e.g., switch from value noise to another type).
3. Ensure the new function signature matches the expected usage in `effect.noise_3d` and `effect.layered_noise`.

### Altering Layered Noise Parameters
1. Modify the default values in the `inputs` array for the `effect.layered_noise` node definition (e.g., change `default: [4]` for layers).
2. If the underlying GLSL logic needs changing, modify the `LAYERS_GLSL` constant.

### Changing Cell Calculation Logic
1. Modify the `CELLS_GLSL` constant to change how distance or cell ID is calculated.
2. If the output ports need renaming or changing type, update the `outputs` array for the `effect.cells_3d` node definition.

## Contracts & pitfalls
- The GLSL constants (`HASH_GLSL`, `NOISE_GLSL`, etc.) must remain valid GLSL syntax for the shader environment to compile.
- The `effect.cells_3d` node relies on the `sgHash3` function being available and correctly implemented for its neighbor search.
- The `effect.layered_noise` node relies on the input `layers` being an integer-like value, even if typed as `float` in the node definition.
- The `effect.cells_3d` node outputs are defined as `float`, but the cell output (`c.y`) is derived from a hash value, which might require careful handling downstream.

## Configuration
No configuration.
