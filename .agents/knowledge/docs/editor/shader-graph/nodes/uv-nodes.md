# UV Nodes (`src/editor/shader-graph/nodes/uv-nodes.ts`)

This file defines several specialized nodes for manipulating UV coordinates within a shader graph, including polar transformations, swirling effects, flipbook sampling, and parallax mapping.

## Look here to
- Define a new UV transformation node (e.g., a new distortion effect).
- Modify the parameters or logic of the `POLAR` or `TWIRL` nodes.
- Change how the `FLIPBOOK` node calculates frame indexing or speed.
- Implement or adjust the parallax mapping logic using `PARALLAX_GLSL`.
- Add a new UV node type to the exported `UV_NODES` array.

## Not here
- The definition of `NodeDef` or `PortDef`: found in `./node-definition`.
- The specific GLSL implementation details for parallax: defined within the `PARALLAX_GLSL` string constant.
- How the nodes are registered or used in the graph editor: handled by the calling context.

## How it works
### Defining UV Nodes
1. The file defines several constant `NodeDef` objects (`POLAR`, `TWIRL`, `FLIPBOOK`, `PARALLAX`) which encapsulate the logic for specific UV operations.
2. For each node, the `emit` function executes the transformation logic based on inputs provided by the context (`ctx`).
3. `POLAR` calculates polar coordinates by finding the difference vector between `uv` and `center`, then returns the length and angle transformed by `radius` and `turns`.
4. `TWIRL` calculates a rotation matrix based on the `strength` and the distance from `center`, applying the rotation to the difference vector.
5. `FLIPBOOK` calculates the required UV based on the current frame, time, and dimensions (`columns`, `rows`) using modulo arithmetic.
6. `PARALLAX` first checks if the `texture` input is linked; if not, it emits a problem and returns the original `uv`. If linked, it declares the `PARALLAX_GLSL` function and returns the result of calling `sgParallax` with the provided inputs.
7. Finally, all defined nodes are collected into the exported array `UV_NODES`.

## Changing it
### Adding a new UV transformation node
1. Define a new `NodeDef` constant following the structure of `POLAR` or `TWIRL`, specifying its `type`, `category`, and `labelKey`.
2. Implement the transformation logic within the `emit` function, using `ctx.input()` to access existing UV inputs.
3. Add the new node definition to the `UV_NODES` export array.

### Modifying Parallax Depth Behavior
1. Locate the `PARALLAX` node definition.
2. Adjust the default value or the logic within the `emit` function for the `depth` input.
3. If the GLSL logic needs changing, modify the `PARALLAX_GLSL` string constant.

## Contracts & pitfalls
- The `PARALLAX` node requires the `texture` input to be linked and contain a valid texture object; otherwise, it emits a `texture_not_linked` problem.
- The `POLAR` and `TWIRL` nodes rely on the `ctx` context correctly resolving the mathematical operations (`length`, `atan`, matrix multiplication) based on the input types.
- The `FLIPBOOK` node assumes `columns` and `rows` are positive for correct size calculation (`max(..., 1.0)`).

## Configuration
No configuration.
