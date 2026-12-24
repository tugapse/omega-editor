# Noise Nodes (`src/editor/shader-graph/nodes/noise-nodes.ts`)

This file defines several specialized shader graph nodes (`RANDOM`, `SLOPE_NOISE`, `CELLS`) that implement procedural noise functions (hash, slope noise, cell distance) using GLSL code snippets.

## Look here to
- How do I define a new procedural noise function for the shader graph?
- Where are the definitions for `sgRand`, `sgSlopeNoise`, and `sgCells` located?
- How can I add a new node type, like a different noise function?
- What are the input/output types for the `SLOPE_NOISE` node?

## Not here
- The definition of `EmitContext` or `NodeDef` structures ([./node-definition.md](/src/editor/shader-graph/nodes/node-definition.md)).
- The overall system handling of shader execution or graph compilation.

## How it works
### Defining Noise Functions
1. The `declare` function is called, which registers the necessary GLSL functions (`rand`, `slope_noise`, or `cells`) into the execution context (`ctx`) based on the `parts` array provided.
2. The `RANDOM` node uses `declare(ctx)` and returns a string expression calling `sgRand` with the `seed` input.
3. The `SLOPE_NOISE` node calls `declare(ctx, 'slope')`, computes an intermediate `vec3` using `sgSlopeNoise` with scaled UVs, and returns the X and Y components of the result.
4. The `CELLS` node calls `declare(ctx, 'cells')`, computes an intermediate `vec2` using `sgCells` with scaled UVs and a phase, and returns the distance (X) and cell ID (Y).

## Changing it
### Adding a new noise function (e.g., Perlin)
1. Define the GLSL source code for the new function (e.g., `PERLIN_GLSL`).
2. Add a new `NodeDef` object, similar to `RANDOM`, `SLOPE_NOISE`, or `CELLS`, defining its inputs, outputs, and `emit` logic.
3. Update the `declare` function signature or logic to allow the new function to be registered when the node is initialized.
4. Add the new node definition to the `NOISE_NODES` export array.

## Contracts & pitfalls
- The GLSL functions (`RAND_GLSL`, `SLOPE_NOISE_GLSL`, `CELLS_GLSL`) are designed to run in both the graph stage and the engine's water stage.
- The `SLOPE_NOISE` node requires the `scale` input to be used as a multiplier on the UV input.
- The `CELLS` node relies on the `phase` input for its calculation.
- The `RANDOM` node uses `i.uv` as the default for the `seed` input if not provided.

## Configuration
No configuration.
